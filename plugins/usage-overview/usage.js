/**
 * Token-use aggregation for the Usage & balance plugin.
 *
 * The Host route and any future caller use these pure helpers: only durable
 * provider-reported usage samples are counted, and fork-inherited events update
 * the replacement state without adding their tokens to the child Session.
 */

const BUCKET_KEYS = [
  'uncachedInputTokens',
  'outputTokens',
  'cacheReadTokens',
  'cacheWriteTokens',
]

const MAX_RANGE_MS = 31 * 24 * 60 * 60 * 1000

/** @returns a fresh zero-filled token bucket. */
function emptyBuckets() {
  return {
    uncachedInputTokens: 0,
    outputTokens: 0,
    cacheReadTokens: 0,
    cacheWriteTokens: 0,
  }
}

/** @param buckets - four non-overlapping token buckets. @returns their total. */
export function totalTokens(buckets) {
  return BUCKET_KEYS.reduce((total, key) => total + buckets[key], 0)
}

/** @returns true when every bucket count is equal. */
function sameBuckets(left, right) {
  return BUCKET_KEYS.every(key => left[key] === right[key])
}

/** @returns a non-negative finite token count, or undefined for malformed input. */
function count(value) {
  return typeof value === 'number' && Number.isFinite(value) && value >= 0 ? value : undefined
}

/**
 * Normalize a provider usage sample into the four buckets the page displays.
 * `inputTokens` is the uncached input; cache reads and writes are separate.
 * @param usage - provider-reported usage from an Assistant settlement.
 * @returns normalized buckets, or undefined when a required count is malformed.
 */
function bucketsFromUsage(usage) {
  if (usage === null || typeof usage !== 'object') return undefined
  const uncachedInputTokens = count(usage.inputTokens)
  const outputTokens = count(usage.outputTokens)
  const cacheReadTokens = count(usage.cacheReadTokens ?? 0)
  const cacheWriteTokens = count(usage.cacheWriteTokens ?? 0)
  if (uncachedInputTokens === undefined || outputTokens === undefined
    || cacheReadTokens === undefined || cacheWriteTokens === undefined) return undefined
  return { uncachedInputTokens, outputTokens, cacheReadTokens, cacheWriteTokens }
}

/**
 * Read the last usage chunk embedded in a durable Assistant stream.
 * @param stream - settlement stream records, possibly packed or absent.
 * @returns the last usage sample, or undefined.
 */
function lastStreamUsage(stream) {
  if (!Array.isArray(stream)) return undefined
  for (let index = stream.length - 1; index >= 0; index -= 1) {
    const record = stream[index]
    if (record?.type === 'chunk' && record.chunk?.type === 'usage') return record.chunk.usage
  }
  return undefined
}

/**
 * The usage sample one Assistant event reports for its attempt.
 * A final Assistant message's direct usage wins over its stream; an attempt
 * only has its stream.
 * @param event - assistant/message or assistant/attempt event.
 * @returns the provider usage sample, or undefined.
 */
function usageOf(event) {
  if (event.type === 'assistant/message' && event.data?.usage !== undefined) return event.data.usage
  return lastStreamUsage(event.data?.stream)
}

/**
 * Fold one complete Session log into usage contributed during a time range.
 * Every inherited event still updates the current attempt sample so a child
 * replacement cannot count inherited tokens, while only own in-range events
 * contribute to the returned buckets.
 * @param snapshot - complete raw log returned by the Session query service.
 * @param from - inclusive Unix epoch milliseconds.
 * @param to - exclusive Unix epoch milliseconds.
 * @returns the contributed buckets and whether any own usage event fell in range.
 */
export function summarizeSessionUsage(snapshot, from, to) {
  const buckets = emptyBuckets()
  let last = null
  let hasUsage = false
  const inherited = Number(snapshot?.inheritedEventCount ?? 0)
  const events = Array.isArray(snapshot?.events) ? snapshot.events : []

  for (const event of events) {
    if (event === null || typeof event !== 'object' || typeof event.type !== 'string') continue
    if (event.type === 'llm/retry-started') {
      if (last !== null && last.turn === event.data?.turn && last.step === event.data?.step) last = null
      continue
    }
    if (event.type !== 'assistant/message' && event.type !== 'assistant/attempt') continue

    const sample = bucketsFromUsage(usageOf(event))
    if (sample === undefined) continue
    const turn = event.data?.turn
    const step = event.data?.step
    if (!Number.isSafeInteger(turn) || !Number.isSafeInteger(step)) continue

    const previous = last !== null && last.turn === turn && last.step === step ? last.buckets : undefined
    if (previous !== undefined && sameBuckets(previous, sample)) continue
    last = { turn, step, buckets: sample }

    if (!(Number(event.seq) >= inherited)) continue
    if (typeof event.time !== 'number' || event.time < from || event.time >= to) continue
    for (const key of BUCKET_KEYS) {
      buckets[key] += sample[key] - (previous?.[key] ?? 0)
    }
    hasUsage = true
  }

  return { buckets, hasUsage }
}

/** @returns an Error carrying an abort reason, suitable for a cancelled route read. */
function aborted(signal) {
  return signal.reason instanceof Error ? signal.reason : new Error('usage overview request aborted')
}

/**
 * Aggregate usage over the complete live-preferred Session corpus.
 * Unreadable Sessions are isolated and counted so the page can disclose a
 * partial result. Session reads run with a small fixed concurrency.
 * @param sessionQuery - Host Session query service.
 * @param from - inclusive Unix epoch milliseconds.
 * @param to - exclusive Unix epoch milliseconds.
 * @param signal - request cancellation.
 * @returns the aggregate and coverage counters.
 */
export async function collectUsage(sessionQuery, from, to, signal) {
  const records = await sessionQuery.listSessions(signal)
  const buckets = emptyBuckets()
  let failedSessions = 0
  let sessionsWithUsage = 0
  let cursor = 0
  const workers = Math.min(4, records.length)

  const worker = async () => {
    while (true) {
      if (signal?.aborted) throw aborted(signal)
      const index = cursor
      cursor += 1
      if (index >= records.length) return
      const record = records[index]
      try {
        const snapshot = await sessionQuery.readSession(record.header.id)
        const summary = summarizeSessionUsage(snapshot, from, to)
        if (summary.hasUsage) sessionsWithUsage += 1
        for (const key of BUCKET_KEYS) buckets[key] += summary.buckets[key]
      } catch (error) {
        failedSessions += 1
        console.error(`[usage-overview] could not read session ${String(record.header.id)}:`, error)
      }
    }
  }

  await Promise.all(Array.from({ length: workers }, () => worker()))

  return {
    from,
    to,
    ...buckets,
    totalTokens: totalTokens(buckets),
    sessions: sessionsWithUsage,
    scannedSessions: records.length,
    failedSessions,
  }
}

/**
 * Parse the route's local-day range. Both fields must be safe integer epoch
 * milliseconds; an omitted pair uses the Host's current local day.
 * @param params - request query parameters.
 * @param now - current time, injectable for tests.
 * @returns a parsed range or a localized diagnostic.
 */
export function parseRange(params, now = Date.now()) {
  const fromRaw = params.get('from')
  const toRaw = params.get('to')
  if (fromRaw === null && toRaw === null) {
    const current = new Date(now)
    const from = new Date(current.getFullYear(), current.getMonth(), current.getDate()).getTime()
    const to = new Date(current.getFullYear(), current.getMonth(), current.getDate() + 1).getTime()
    return { ok: true, from, to }
  }
  if (fromRaw === null || toRaw === null) {
    return { ok: false, message: 'from and to must be provided together' }
  }
  const from = Number(fromRaw)
  const to = Number(toRaw)
  if (!Number.isSafeInteger(from) || !Number.isSafeInteger(to) || from < 0) {
    return { ok: false, message: 'from and to must be non-negative safe integers' }
  }
  if (to <= from) return { ok: false, message: 'to must be greater than from' }
  if (to - from > MAX_RANGE_MS) return { ok: false, message: 'the requested range is too large' }
  return { ok: true, from, to }
}
