/**
 * Usage & balance Host half.
 *
 * Registers authenticated, read-only Connection Fetch routes. The browser passes
 * its local day boundaries so "today" follows the user's clock. The usage route
 * aggregates local Session logs; the spend route reads the signed-in account's
 * Platform cost series through the account service. Neither route makes a model
 * call.
 */

import { fetchPlatformSpend, parseTimezoneOffset } from './spend.js'
import { collectUsage, parseRange } from './usage.js'

const ROUTE_PATH = '/api/usage-overview/today'
const SPEND_ROUTE_PATH = '/api/usage-overview/spend'

/** @returns a JSON response that must not be cached. */
function json(payload, status = 200) {
  return new Response(JSON.stringify(payload), {
    status,
    headers: {
      'content-type': 'application/json; charset=utf-8',
      'cache-control': 'no-store',
    },
  })
}

export function apply(ctx) {
  ctx.inject(['connection'], (connectionCtx) => {
    connectionCtx.effect(() => connectionCtx.connection.fetch.register({
      path: ROUTE_PATH,
      methods: ['GET'],
      requestBody: 'buffered',
      fetch: async (request) => {
        const url = new URL(request.url)
        const sessionQuery = connectionCtx.get('sessionQuery')
        if (sessionQuery === undefined) {
          return json({
            ok: false,
            error: {
              code: 'usage-overview/unavailable',
              message: 'the Session query service is not mounted in this profile',
            },
          }, 503)
        }
        const range = parseRange(url.searchParams)
        if (!range.ok) {
          return json({
            ok: false,
            error: { code: 'usage-overview/invalid-range', message: range.message },
          }, 400)
        }
        try {
          const value = await collectUsage(sessionQuery, range.from, range.to, request.signal)
          return json({ ok: true, value })
        } catch (error) {
          console.error('[usage-overview] aggregation failed:', error)
          return json({
            ok: false,
            error: {
              code: 'usage-overview/failed',
              message: error instanceof Error ? error.message : String(error),
            },
          }, 500)
        }
      },
    }), 'usage-overview: token usage route')

    connectionCtx.effect(() => connectionCtx.connection.fetch.register({
      path: SPEND_ROUTE_PATH,
      methods: ['GET'],
      requestBody: 'buffered',
      fetch: async (request) => {
        const url = new URL(request.url)
        const range = parseRange(url.searchParams)
        if (!range.ok) {
          return json({
            ok: false,
            error: { code: 'usage-overview/invalid-range', message: range.message },
          }, 400)
        }
        const account = connectionCtx.get('deepseekAccount')
        if (account === undefined) {
          return json({
            ok: false,
            error: {
              code: 'usage-overview/account-unavailable',
              message: 'the DeepSeek account service is not mounted in this profile',
            },
          }, 503)
        }
        try {
          const locale = url.searchParams.get('locale') ?? undefined
          const version = url.searchParams.get('version') ?? undefined
          const value = await fetchPlatformSpend(account, {
            ...range,
            timezoneOffsetSeconds: parseTimezoneOffset(url.searchParams, range.from),
            locale,
            version,
          }, request.signal)
          return json({ ok: true, value })
        } catch (error) {
          console.error('[usage-overview] spend request failed:', error)
          return json({
            ok: false,
            error: {
              code: 'usage-overview/spend-failed',
              message: error instanceof Error ? error.message : String(error),
            },
          }, 502)
        }
      },
    }), 'usage-overview: Platform spend route')
  })
}
