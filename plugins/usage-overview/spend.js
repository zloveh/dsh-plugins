/**
 * Today's Platform spend for the Usage & balance plugin.
 *
 * The Platform's cost dashboard is a private endpoint. The account service's
 * platform session supplies the signed-in grant and deployment headers for the
 * configured Platform origin; this module adds the client identity and sums the
 * cost series per currency, API key, and model over the requested local-day range.
 */

const COST_PATH = '/api/v0/usage/by_api_key/cost'
const REQUEST_TIMEOUT_MS = 15_000
const MAX_OFFSET_SECONDS = 24 * 60 * 60
const DECIMAL_PLACES = 8

/** @returns a finite number, or undefined for malformed input. */
function finiteNumber(value) {
  if (typeof value === 'number') return Number.isFinite(value) ? value : undefined
  if (typeof value === 'string' && value.trim() !== '') {
    const parsed = Number(value.trim())
    return Number.isFinite(parsed) ? parsed : undefined
  }
  return undefined
}

/** @returns the numeric value of a Platform scalar, which may be wrapped as { value }. */
function scalarNumber(value) {
  if (value !== null && typeof value === 'object' && 'value' in value) return finiteNumber(value.value)
  return finiteNumber(value)
}

/** @returns a stable amount with the sub-cent precision the Platform reports. */
function roundedAmount(value) {
  return Math.round(value * 10 ** DECIMAL_PLACES) / 10 ** DECIMAL_PLACES
}

/**
 * Parse the browser's UTC offset for the Platform usage query. The query
 * accepts a single fixed offset in seconds, matching the browser day passed by
 * the Client; a malformed or absent value falls back to the Host's offset.
 * @param params - request query parameters.
 * @param from - range start in Unix milliseconds.
 * @returns offset seconds east of UTC.
 */
export function parseTimezoneOffset(params, from) {
  const raw = params.get('tz')
  if (raw !== null) {
    const offset = finiteNumber(raw)
    if (Number.isSafeInteger(offset) && Math.abs(offset) <= MAX_OFFSET_SECONDS) return offset
  }
  return -new Date(from).getTimezoneOffset() * 60
}

/**
 * Inspect the Platform's response envelope without discarding business data.
 * @param payload - parsed JSON response.
 * @returns an unauthorized marker and/or an error message.
 */
function inspectEnvelope(payload) {
  if (payload === null || typeof payload !== 'object') {
    return { error: 'the Platform usage response is not an object' }
  }
  const code = finiteNumber(payload.code)
  const message = typeof payload.msg === 'string' && payload.msg.trim() !== ''
    ? `: ${payload.msg.trim()}` : ''
  if (code !== undefined && code !== 0) {
    if (code === 40003) return { unauthorized: true }
    return { error: `the Platform usage request was rejected (code ${code}${message})` }
  }
  const business = payload.data
  if (business !== null && typeof business === 'object') {
    const bizCode = finiteNumber(business.biz_code)
    const bizMessage = typeof business.biz_msg === 'string' && business.biz_msg.trim() !== ''
      ? `: ${business.biz_msg.trim()}` : ''
    if (bizCode !== undefined && bizCode !== 0) {
      if (bizCode === 40003) return { unauthorized: true }
      return { error: `the Platform usage request was rejected (business code ${bizCode}${bizMessage})` }
    }
  }
  return {}
}

/** @returns the cost business payload, rejecting a response that omitted it. */
function requireCostData(payload) {
  const data = payload?.data?.biz_data
  if (data === undefined || data === null || typeof data !== 'object') {
    throw new Error('the Platform cost response is missing its business data')
  }
  return data
}

/**
 * Sum the Platform cost series that fall in a local-day range.
 * @param payload - parsed cost response envelope.
 * @param startSec - inclusive bucket time in Unix seconds.
 * @param endSec - exclusive bucket time in Unix seconds.
 * @returns amounts sorted by currency; a currency appears only when at least one
 *   of its series has an in-range bucket, including a zero-cost bucket.
 */
export function summarizeCostPayload(payload, startSec, endSec) {
  const blocks = payload?.data?.biz_data?.data
  if (blocks === undefined || blocks === null) return []
  if (!Array.isArray(blocks)) throw new Error('the Platform cost response has an invalid currency list')

  const totals = new Map()
  for (const block of blocks) {
    if (block === null || typeof block !== 'object') continue
    const currency = typeof block.currency === 'string' ? block.currency.trim() : ''
    if (currency === '') continue
    const seriesList = Array.isArray(block.series) ? block.series : []
    for (const series of seriesList) {
      const buckets = Array.isArray(series?.buckets) ? series.buckets : []
      for (const bucket of buckets) {
        if (bucket === null || typeof bucket !== 'object') continue
        const time = finiteNumber(bucket.time)
        if (time === undefined || time < startSec || time >= endSec) continue
        const amount = scalarNumber(bucket.cost) ?? 0
        totals.set(currency, (totals.get(currency) ?? 0) + amount)
      }
    }
  }

  return [...totals.entries()]
    .sort(([left], [right]) => (left < right ? -1 : left > right ? 1 : 0))
    .map(([currency, amount]) => ({ currency, amount: roundedAmount(amount) }))
}

/** @returns a signal covering caller cancellation and a bounded timeout. */
function combinedSignal(signal) {
  const signals = [signal]
  if (typeof AbortSignal !== 'undefined' && typeof AbortSignal.timeout === 'function') {
    signals.push(AbortSignal.timeout(REQUEST_TIMEOUT_MS))
  }
  const active = signals.filter(value => value !== undefined && value !== null)
  if (active.length === 0) return undefined
  if (active.length === 1) return active[0]
  if (typeof AbortSignal !== 'undefined' && typeof AbortSignal.any === 'function') return AbortSignal.any(active)
  return active[0]
}

/** @returns the Platform wire locale for one DSH locale tag. */
function platformWireLocale(locale) {
  return locale.toLowerCase().split(/[-_]/)[0] === 'zh' ? 'zh_CN' : 'en_US'
}

/** @returns a header-safe optional value. */
function headerSafe(value, pattern) {
  return typeof value === 'string' && pattern.test(value) ? value : undefined
}

/**
 * Read the signed-in account's Platform spend for one local-day range.
 * @param account - Host deepseekAccount service.
 * @param range - inclusive/exclusive Unix millisecond boundaries and the browser's offset.
 * @param signal - caller cancellation.
 * @param fetchImpl - fetch implementation, injectable for tests.
 * @returns signed-out, or the sorted currency amounts for the range.
 */
export async function fetchPlatformSpend(account, range, signal, fetchImpl = globalThis.fetch) {
  if (account === undefined || account === null || typeof account.getPlatformSession !== 'function') {
    throw new Error('the account service is unavailable')
  }
  const session = await account.getPlatformSession()
  if (session === null) return { status: 'signed-out', amounts: [] }
  let origin
  try {
    origin = new URL(session.origin).origin
  } catch {
    throw new Error('the account Platform URL is unavailable')
  }
  const token = typeof session.token === 'string' ? session.token : ''
  if (token === '') return { status: 'signed-out', amounts: [] }

  const startSec = Math.floor(range.from / 1000)
  const endSec = Math.ceil(range.to / 1000)
  const query = new URLSearchParams({
    start: String(startSec),
    end: String(endSec),
    tz: String(range.timezoneOffsetSeconds),
  })
  const url = new URL(`${COST_PATH}?${query.toString()}`, origin)
  const deploymentHeaders = session.requestHeaders !== null && typeof session.requestHeaders === 'object'
    ? session.requestHeaders : {}
  const version = headerSafe(range.version, /^[0-9A-Za-z._+~-]{1,64}$/)
  const locale = headerSafe(range.locale, /^[A-Za-z0-9_-]{1,32}$/)
  const headers = {
    ...deploymentHeaders,
    'x-dsh-auth-token': token,
    'x-client-platform': 'web',
    'x-client-bundle-id': '',
    'x-client-timezone-offset': String(range.timezoneOffsetSeconds),
    accept: 'application/json',
    ...(version === undefined ? {} : { 'x-client-version': version }),
    ...(locale === undefined ? {} : { 'x-client-locale': platformWireLocale(locale) }),
  }

  const requestSignal = combinedSignal(signal)
  let response
  try {
    response = await fetchImpl(url, {
      method: 'GET',
      headers,
      redirect: 'error',
      signal: requestSignal,
    })
  } catch (error) {
    throw error
  }

  let text
  try {
    text = await response.text()
  } catch (error) {
    throw error
  }

  let payload
  try {
    payload = JSON.parse(text)
  } catch {
    if (response.status === 401) {
      throw new Error('the DeepSeek Platform rejected the account credential')
    }
    throw new Error(`the Platform usage request returned HTTP ${response.status} without JSON`)
  }

  const envelope = inspectEnvelope(payload)
  if (envelope.unauthorized === true || response.status === 401) {
    throw new Error('the DeepSeek Platform rejected the account credential')
  }
  if (!response.ok) {
    throw new Error(envelope.error ?? `the Platform usage request returned HTTP ${response.status}`)
  }
  if (envelope.error !== undefined) throw new Error(envelope.error)
  requireCostData(payload)

  return {
    status: 'ready',
    amounts: summarizeCostPayload(payload, startSec, endSec),
  }
}
