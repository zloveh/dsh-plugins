window.__ModuleLoader__.load({
  id: '@zloveh/dsh-usage-overview',
  factory(require) {
    const React = require('react')
    const h = React.createElement
    const { useEffect, useRef, useState } = React

    const NS = 'usageOverview'
    const PANEL_ID = 'usage-overview'
    const USAGE_ROUTE = 'api/usage-overview/today'
    const SPEND_ROUTE = 'api/usage-overview/spend'

    const en = {
      panel: 'Usage & balance',
      title: 'Usage & balance',
      subtitle: 'Today\'s local token use, DeepSeek Platform spend, and your account balance',
      refresh: 'Refresh',
      refreshing: 'Refreshing…',
      updatedAt: 'Updated {time}',
      tokenCardTitle: 'Today\'s token use',
      usageLoading: 'Reading local sessions…',
      usageUnavailable: 'Could not load local token use.',
      noUsage: 'No token use recorded today.',
      totalTokens: 'Total tokens',
      uncachedInput: 'Uncached input',
      cacheRead: 'Cache hit',
      cacheWrite: 'Cache write',
      output: 'Output',
      spendCardTitle: 'Today\'s spend',
      spendLoading: 'Reading today\'s spend…',
      spendUnavailable: 'Could not load today\'s spend.',
      spendSignedOut: 'Sign in to a DeepSeek account to see today\'s spend.',
      spendNoAmounts: 'No Platform spend recorded today.',
      spendSource: 'DeepSeek Platform',
      spendNote: 'From DeepSeek Platform usage data; may include calls from other clients and devices.',
      sessionsCount: '{count} sessions',
      sessionsCountOne: '1 session',
      partialSessions: '{count} sessions could not be read',
      partialSessionsOne: '1 session could not be read',
      usageNote: 'Counted from local DSH sessions for today. This is not a Platform billing statement.',
      balanceCardTitle: 'Account balance',
      balanceLoading: 'Reading balance…',
      balanceSignedOut: 'Sign in to a DeepSeek account to see your balance.',
      balanceSignedOutSettings: 'Sign in to a DeepSeek account in Settings to see your balance.',
      signIn: 'Sign in',
      balanceUnavailable: 'No balance information',
      balanceFailed: 'Could not load the account balance.',
      rechargeBalance: 'Balance',
      bonusBalance: 'Bonus balance',
      balanceNote: 'Read from the DeepSeek Platform.',
    }

    const zh = {
      panel: '用量与余额',
      title: '用量与余额',
      subtitle: '本机今日 token 消耗、平台消耗金额与账户余额',
      refresh: '刷新',
      refreshing: '刷新中…',
      updatedAt: '更新于 {time}',
      tokenCardTitle: '今日 token 消耗',
      usageLoading: '正在读取本机会话…',
      usageUnavailable: '无法读取本机 token 消耗。',
      noUsage: '今日暂无 token 消耗记录。',
      totalTokens: '总 token',
      uncachedInput: '未缓存输入',
      cacheRead: '缓存命中',
      cacheWrite: '缓存写入',
      output: '输出',
      spendCardTitle: '今日消耗金额',
      spendLoading: '正在读取今日消耗金额…',
      spendUnavailable: '无法读取今日消耗金额。',
      spendSignedOut: '登录 DeepSeek 账户后可查看今日消耗金额。',
      spendNoAmounts: '今日暂无平台消耗记录。',
      spendSource: 'DeepSeek 平台',
      spendNote: '来自 DeepSeek 平台用量数据，可能包含其他客户端与设备的调用。',
      sessionsCount: '{count} 个会话',
      sessionsCountOne: '{count} 个会话',
      partialSessions: '{count} 个会话读取失败',
      partialSessionsOne: '{count} 个会话读取失败',
      usageNote: '按本机 DSH 会话统计，不是平台账单；实际扣费以平台为准。',
      balanceCardTitle: '账户余额',
      balanceLoading: '正在读取余额…',
      balanceSignedOut: '登录 DeepSeek 账户后可查看余额。',
      balanceSignedOutSettings: '请在设置中登录 DeepSeek 账户后查看余额。',
      signIn: '登录',
      balanceUnavailable: '暂无余额信息',
      balanceFailed: '无法读取账户余额。',
      rechargeBalance: '充值余额',
      bonusBalance: '赠送余额',
      balanceNote: '读取自 DeepSeek 平台。',
    }

    const styles = `
.dsh-usage-page {
  display: flex;
  width: 100%;
  height: 100%;
  min-width: 0;
  min-height: 0;
  overflow: hidden;
  color: var(--dsw-alias-label-primary);
  background: var(--dsw-alias-bg-base);
  font-size: 14px;
  line-height: 1.6;
}
.dsh-usage-scroll {
  flex: 1;
  min-height: 0;
  overflow: auto;
  scrollbar-gutter: stable;
}
.dsh-usage-content {
  box-sizing: border-box;
  display: flex;
  flex-direction: column;
  min-height: 100%;
  max-width: calc(960px + 2 * clamp(24px, 4vw, 48px));
  margin: 0 auto;
  padding: 0 clamp(24px, 4vw, 48px) 48px;
}
.dsh-usage-heading {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  padding-top: 28px;
  margin-bottom: 24px;
}
[data-platform='darwin'] .dsh-usage-heading {
  padding-top: calc(28px + var(--dsh-frame-top-clearance, 0px));
}
.dsh-usage-titleblock {
  flex: 1 1 260px;
  min-width: 0;
}
.dsh-usage-heading h1 {
  margin: 0;
  font-size: 20px;
  line-height: 28px;
  font-weight: 500;
}
.dsh-usage-subtitle {
  margin: 4px 0 0;
  color: var(--dsw-alias-label-secondary);
  font-size: 13px;
  line-height: 20px;
}
.dsh-usage-updated {
  min-height: 20px;
  margin-top: 2px;
  color: var(--dsw-alias-label-tertiary);
  font-size: 12px;
  line-height: 20px;
}
.dsh-usage-refresh {
  display: inline-flex;
  flex: none;
  align-items: center;
  justify-content: center;
  height: 32px;
  padding: 0 12px;
  border: 0.5px solid var(--dsw-alias-border-l2);
  border-radius: var(--dsw-radius-md);
  background: var(--dsw-alias-bg-layer-1);
  color: var(--dsw-alias-label-primary);
  font: inherit;
  font-size: 13px;
  line-height: 20px;
  cursor: pointer;
  -webkit-app-region: no-drag;
}
.dsh-usage-refresh:hover:not(:disabled) {
  background: var(--dsw-alias-interactive-bg-hover);
}
.dsh-usage-refresh:disabled {
  opacity: 0.55;
  cursor: default;
}
.dsh-usage-refresh:focus-visible {
  outline: 2px solid var(--dsw-alias-brand-primary);
  outline-offset: 2px;
}
.dsh-usage-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
  gap: 16px;
  align-items: stretch;
}
.dsh-usage-progress {
  position: relative;
  height: 2px;
  margin: -12px 0 16px;
  overflow: hidden;
  border-radius: 1px;
  background: var(--dsw-alias-bg-layer-2);
}
.dsh-usage-progressIdle {
  background: transparent;
}
.dsh-usage-progress > span {
  position: absolute;
  inset-block: 0;
  left: 0;
  width: 36%;
  border-radius: 1px;
  background: var(--dsw-alias-brand-primary);
  animation: dsh-usage-progress-slide 1.15s ease-in-out infinite;
}
@keyframes dsh-usage-progress-slide {
  0% {
    transform: translateX(-110%);
  }
  100% {
    transform: translateX(380%);
  }
}
.dsh-usage-card {
  display: flex;
  flex-direction: column;
  gap: 14px;
  min-width: 0;
  padding: 20px;
  border: 0.5px solid var(--dsw-alias-border-l1);
  border-radius: var(--dsw-radius-lg);
  background: var(--dsw-alias-bg-layer-1);
}
.dsh-usage-cardHead {
  display: flex;
  flex-wrap: wrap;
  align-items: baseline;
  justify-content: space-between;
  gap: 12px;
}
.dsh-usage-cardHead h2 {
  margin: 0;
  font-size: 15px;
  line-height: 22px;
  font-weight: 500;
}
.dsh-usage-meta {
  color: var(--dsw-alias-label-tertiary);
  font-size: 12px;
  line-height: 20px;
  white-space: nowrap;
}
.dsh-usage-primaryLabel {
  margin-top: 2px;
  color: var(--dsw-alias-label-secondary);
  font-size: 12px;
  line-height: 18px;
}
.dsh-usage-primaryValue {
  display: flex;
  flex-wrap: wrap;
  align-items: baseline;
  gap: 8px 16px;
  margin-top: -6px;
  color: var(--dsw-alias-label-primary);
  font-size: 32px;
  font-weight: 600;
  line-height: 40px;
  letter-spacing: -0.4px;
  font-variant-numeric: tabular-nums;
  overflow-wrap: anywhere;
}
.dsh-usage-amount {
  font-variant-numeric: tabular-nums;
  white-space: nowrap;
}
.dsh-usage-breakdown {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(130px, 1fr));
  gap: 10px 18px;
  margin: 0;
  padding: 0;
  list-style: none;
}
.dsh-usage-breakdownItem {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  gap: 12px;
  min-width: 0;
  color: var(--dsw-alias-label-secondary);
  font-size: 13px;
  line-height: 20px;
}
.dsh-usage-breakdownValue {
  color: var(--dsw-alias-label-primary);
  font-variant-numeric: tabular-nums;
  white-space: nowrap;
}
.dsh-usage-divider {
  height: 0.5px;
  background: var(--dsw-alias-border-l1);
}
.dsh-usage-row {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  gap: 16px;
  min-width: 0;
  color: var(--dsw-alias-label-secondary);
  font-size: 13px;
  line-height: 20px;
}
.dsh-usage-rowValue {
  min-width: 0;
  color: var(--dsw-alias-label-primary);
  text-align: right;
  overflow-wrap: anywhere;
}
.dsh-usage-walletList {
  display: inline-flex;
  flex-wrap: wrap;
  justify-content: flex-end;
  gap: 6px 12px;
  min-width: 0;
}
.dsh-usage-note {
  margin: 0;
  color: var(--dsw-alias-label-tertiary);
  font-size: 12px;
  line-height: 20px;
}
.dsh-usage-card > .dsh-usage-note:last-child {
  margin-top: auto;
}
.dsh-usage-cardFoot {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 8px 16px;
  margin-top: auto;
  color: var(--dsw-alias-label-tertiary);
  font-size: 12px;
  line-height: 20px;
}
.dsh-usage-state,
.dsh-usage-empty {
  margin: 0;
  color: var(--dsw-alias-label-secondary);
  font-size: 13px;
  line-height: 20px;
}
.dsh-usage-empty {
  color: var(--dsw-alias-label-tertiary);
}
.dsh-usage-stateBlock {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 8px;
}
.dsh-usage-linkButton {
  padding: 0;
  border: 0;
  background: transparent;
  color: var(--dsw-alias-brand-primary);
  font: inherit;
  font-size: 13px;
  line-height: 20px;
  text-decoration: underline;
  text-underline-offset: 2px;
  cursor: pointer;
}
.dsh-usage-linkButton:hover {
  text-decoration-thickness: 2px;
}
.dsh-usage-linkButton:focus-visible {
  outline: 2px solid var(--dsw-alias-brand-primary);
  outline-offset: 2px;
  border-radius: var(--dsw-radius-sm);
}
.dsh-usage-error {
  display: flex;
  flex-direction: column;
  gap: 2px;
  padding: 10px 12px;
  border-radius: var(--dsw-radius-md);
  background: var(--dsw-alias-bg-layer-2);
  color: var(--dsw-alias-state-error-primary);
  font-size: 13px;
  line-height: 20px;
}
.dsh-usage-errorDetail {
  color: var(--dsw-alias-label-tertiary);
  font-size: 12px;
  line-height: 18px;
  overflow-wrap: anywhere;
}
.dsh-usage-warning {
  margin: 0;
  color: var(--dsw-alias-state-warn-primary);
  font-size: 12px;
  line-height: 20px;
}
@media (max-width: 767px) {
  .dsh-usage-content {
    padding-inline: 20px;
  }
  .dsh-usage-heading {
    padding-top: 20px;
    margin-bottom: 20px;
  }
  [data-platform='darwin'] .dsh-usage-heading {
    padding-top: calc(20px + var(--dsh-frame-top-clearance, 0px));
  }
  .dsh-usage-grid {
    grid-template-columns: minmax(0, 1fr);
  }
  .dsh-usage-primaryValue {
    font-size: 28px;
    line-height: 36px;
  }
}
@media (max-width: 480px) {
  .dsh-usage-breakdown {
    grid-template-columns: minmax(0, 1fr);
  }
}
@media (prefers-reduced-motion: reduce) {
  .dsh-usage-progress > span {
    width: 100%;
    animation: none;
    opacity: 0.6;
  }
}
`

    function currentClientVersion() {
      const boot = globalThis.__DSH_BOOT__
      if (boot && boot.release && typeof boot.release.version === 'string' && boot.release.version !== '') {
        return boot.release.version
      }
      const env = globalThis.process && globalThis.process.env
      if (env && typeof env.DSH_CLIENT_VERSION === 'string' && env.DSH_CLIENT_VERSION !== '') {
        return env.DSH_CLIENT_VERSION
      }
      return undefined
    }

    function errorText(error) {
      return error instanceof Error ? error.message : String(error)
    }

    function localeTag(locale) {
      return typeof locale === 'string' && locale !== '' ? locale : undefined
    }

    function formatInteger(value, locale) {
      return new Intl.NumberFormat(localeTag(locale), { maximumFractionDigits: 0 })
        .format(Number.isFinite(value) ? value : 0)
    }

    function formatDate(milliseconds, locale) {
      try {
        return new Intl.DateTimeFormat(localeTag(locale), {
          year: 'numeric',
          month: 'long',
          day: 'numeric',
          weekday: 'short',
        }).format(new Date(milliseconds))
      } catch {
        return new Date(milliseconds).toLocaleDateString()
      }
    }

    function formatTime(milliseconds, locale) {
      try {
        return new Intl.DateTimeFormat(localeTag(locale), {
          hour: '2-digit',
          minute: '2-digit',
          second: '2-digit',
        }).format(new Date(milliseconds))
      } catch {
        return new Date(milliseconds).toLocaleTimeString()
      }
    }

    function formatAmount(value, locale) {
      return new Intl.NumberFormat(localeTag(locale), {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
      }).format(value)
    }

    function formatBalance(amount, currency, locale) {
      const symbol = currency === 'CNY' ? '¥' : currency === 'USD' ? '$' : `${String(currency)} `
      const value = Number(amount)
      if (!Number.isFinite(value)) return `${String(amount)} ${String(currency)}`
      if (value === 0) return `${symbol}0.00`
      if (value > 0 && value < 0.01) return `<${symbol}0.01`
      if (value < 0) {
        const absolute = Math.abs(value)
        return absolute < 0.01 ? `-${symbol}0.01` : `-${symbol}${formatAmount(absolute, locale)}`
      }
      return `${symbol}${formatAmount(value, locale)}`
    }

    function formatSpend(amount, currency, locale) {
      const symbol = currency === 'CNY' ? '¥' : currency === 'USD' ? '$' : `${String(currency)} `
      const value = Number(amount)
      if (!Number.isFinite(value)) return `${String(amount)} ${String(currency)}`
      const formatted = new Intl.NumberFormat(localeTag(locale), {
        minimumFractionDigits: 2,
        maximumFractionDigits: 4,
      }).format(Math.abs(value))
      return `${value < 0 ? '-' : ''}${symbol}${formatted}`
    }

    function positiveWallets(wallets) {
      return (Array.isArray(wallets) ? wallets : []).filter((wallet) => {
        const value = Number(wallet?.balance)
        return !Number.isFinite(value) || value > 0
      })
    }

    function WalletAmounts({ wallets, locale }) {
      return h('span', { className: 'dsh-usage-walletList' },
        wallets.map((wallet, index) => h('span', {
          className: 'dsh-usage-amount',
          key: `${String(wallet?.currency)}-${index}`,
        }, formatBalance(wallet?.balance, wallet?.currency, locale))))
    }

    function UsageIcon({ size }) {
      return h('svg', {
        viewBox: '0 0 24 24',
        width: size,
        height: size,
        fill: 'none',
        stroke: 'currentColor',
        strokeWidth: 1.6,
        strokeLinecap: 'round',
        strokeLinejoin: 'round',
        'aria-hidden': 'true',
        focusable: 'false',
        style: { display: 'block' },
      },
      h('path', { d: 'M4 20h16' }),
      h('path', { d: 'M8 20v-5' }),
      h('path', { d: 'M12 20V8' }),
      h('path', { d: 'M16 20v-8' }))
    }

    function UsageCard({ t, dateLabel, locale, usage, loading, error }) {
      const total = usage ? usage.totalTokens : 0
      const sessionsLabel = usage === null
        ? null
        : usage.sessions === 1
          ? t('sessionsCountOne', { count: usage.sessions })
          : t('sessionsCount', { count: usage.sessions })
      return h('article', { className: 'dsh-usage-card', 'aria-busy': loading },
        h('div', { className: 'dsh-usage-cardHead' },
          h('h2', null, t('tokenCardTitle')),
          h('span', { className: 'dsh-usage-meta' }, dateLabel)),
        error !== null ? h('div', { className: 'dsh-usage-error', role: 'alert' },
          h('span', null, t('usageUnavailable')),
          h('span', { className: 'dsh-usage-errorDetail' }, error)) : null,
        usage !== null ? [
          h('div', { key: 'label', className: 'dsh-usage-primaryLabel' }, t('totalTokens')),
          h('div', { key: 'value', className: 'dsh-usage-primaryValue' }, formatInteger(total, locale)),
          total === 0
            ? h('p', { key: 'empty', className: 'dsh-usage-empty' }, t('noUsage'))
            : h('ul', { key: 'breakdown', className: 'dsh-usage-breakdown' },
              h('li', { className: 'dsh-usage-breakdownItem' },
                h('span', null, t('uncachedInput')),
                h('span', { className: 'dsh-usage-breakdownValue' }, formatInteger(usage.uncachedInputTokens, locale))),
              h('li', { className: 'dsh-usage-breakdownItem' },
                h('span', null, t('cacheRead')),
                h('span', { className: 'dsh-usage-breakdownValue' }, formatInteger(usage.cacheReadTokens, locale))),
              h('li', { className: 'dsh-usage-breakdownItem' },
                h('span', null, t('cacheWrite')),
                h('span', { className: 'dsh-usage-breakdownValue' }, formatInteger(usage.cacheWriteTokens, locale))),
              h('li', { className: 'dsh-usage-breakdownItem' },
                h('span', null, t('output')),
                h('span', { className: 'dsh-usage-breakdownValue' }, formatInteger(usage.outputTokens, locale)))),
          usage.failedSessions > 0
            ? h('p', { key: 'partial', className: 'dsh-usage-warning', role: 'status' },
              usage.failedSessions === 1
                ? t('partialSessionsOne', { count: usage.failedSessions })
                : t('partialSessions', { count: usage.failedSessions })) : null,
        ] : loading
          ? h('p', { className: 'dsh-usage-state', role: 'status' }, t('usageLoading'))
          : error === null ? h('p', { className: 'dsh-usage-state' }, t('usageUnavailable')) : null,
        h('p', { className: 'dsh-usage-note' }, t('usageNote')),
        h('div', { className: 'dsh-usage-cardFoot' },
          h('span', null, sessionsLabel)))
    }

    function BalanceCard({ t, locale, balance, loading, error, signIn, canSignIn }) {
      const normalWallets = balance && balance.status === 'ready' ? (balance.normalWallets ?? []) : []
      const bonusWallets = balance && balance.status === 'ready' ? positiveWallets(balance.bonusWallets) : []
      const body = []
      if (error !== null) {
        body.push(h('div', { key: 'error', className: 'dsh-usage-error', role: 'alert' },
          h('span', null, t('balanceFailed')),
          h('span', { className: 'dsh-usage-errorDetail' }, error)))
      }
      if (balance === null) {
        if (error === null) {
          body.push(loading
            ? h('p', { key: 'loading', className: 'dsh-usage-state', role: 'status' }, t('balanceLoading'))
            : h('p', { key: 'unavailable', className: 'dsh-usage-state' }, t('balanceUnavailable')))
        }
      } else if (balance.status === 'ready') {
        if (normalWallets.length === 0 && bonusWallets.length === 0) {
          body.push(h('p', { key: 'empty', className: 'dsh-usage-state' }, t('balanceUnavailable')))
        } else {
          if (normalWallets.length > 0) {
            body.push(h('div', { key: 'balanceLabel', className: 'dsh-usage-primaryLabel' }, t('rechargeBalance')))
            body.push(h('div', { key: 'balanceValue', className: 'dsh-usage-primaryValue' },
              h(WalletAmounts, { wallets: normalWallets, locale })))
          }
          if (bonusWallets.length > 0) {
            if (normalWallets.length > 0) body.push(h('div', { key: 'bonusDivider', className: 'dsh-usage-divider' }))
            body.push(h('div', { key: 'bonusRow', className: 'dsh-usage-row' },
              h('span', null, t('bonusBalance')),
              h('span', { className: 'dsh-usage-rowValue' },
                h(WalletAmounts, { wallets: bonusWallets, locale }))))
          }
        }
      } else if (error === null) {
        if (balance.status === 'signed-out') {
          const inlineSignIn = canSignIn()
          body.push(h('div', { key: 'signedOut', className: 'dsh-usage-stateBlock' },
            h('p', { className: 'dsh-usage-state' },
              t(inlineSignIn ? 'balanceSignedOut' : 'balanceSignedOutSettings')),
            inlineSignIn ? h('button', {
              type: 'button',
              className: 'dsh-usage-linkButton',
              onClick: signIn,
            }, t('signIn')) : null))
        } else if (balance.status === 'failed') {
          body.push(h('div', { key: 'failed', className: 'dsh-usage-error', role: 'alert' }, t('balanceFailed')))
        }
      }

      return h('article', { className: 'dsh-usage-card', 'aria-busy': loading },
        h('div', { className: 'dsh-usage-cardHead' },
          h('h2', null, t('balanceCardTitle'))),
        body,
        h('p', { className: 'dsh-usage-note' }, t('balanceNote')))
    }

    function SpendCard({ t, locale, spend, loading, error, signIn, canSignIn }) {
      const amounts = spend && spend.status === 'ready' ? (spend.amounts ?? []) : []
      const body = []
      if (error !== null) {
        body.push(h('div', { key: 'error', className: 'dsh-usage-error', role: 'alert' },
          h('span', null, t('spendUnavailable')),
          h('span', { className: 'dsh-usage-errorDetail' }, error)))
      }
      if (spend === null) {
        if (error === null) {
          body.push(loading
            ? h('p', { key: 'loading', className: 'dsh-usage-state', role: 'status' }, t('spendLoading'))
            : h('p', { key: 'unavailable', className: 'dsh-usage-state' }, t('spendUnavailable')))
        }
      } else if (spend.status === 'ready') {
        if (amounts.length === 0) {
          body.push(h('p', { key: 'empty', className: 'dsh-usage-empty' }, t('spendNoAmounts')))
        } else {
          body.push(h('div', { key: 'label', className: 'dsh-usage-primaryLabel' }, t('spendSource')))
          body.push(h('div', { key: 'value', className: 'dsh-usage-primaryValue' },
            amounts.map((item, index) => h('span', {
              key: `${String(item?.currency)}-${index}`,
              className: 'dsh-usage-amount',
            }, formatSpend(item?.amount, item?.currency, locale)))))
        }
      } else if (error === null) {
        if (spend.status === 'signed-out') {
          body.push(h('div', { key: 'signedOut', className: 'dsh-usage-stateBlock' },
            h('p', { className: 'dsh-usage-state' }, t('spendSignedOut')),
            canSignIn() ? h('button', {
              type: 'button',
              className: 'dsh-usage-linkButton',
              onClick: signIn,
            }, t('signIn')) : null))
        } else {
          body.push(h('p', { key: 'unavailable', className: 'dsh-usage-state' }, t('spendUnavailable')))
        }
      }

      return h('article', { className: 'dsh-usage-card', 'aria-busy': loading },
        h('div', { className: 'dsh-usage-cardHead' },
          h('h2', null, t('spendCardTitle'))),
        body,
        h('p', { className: 'dsh-usage-note' }, t('spendNote')))
    }

    function UsagePage({
      t,
      getLocale,
      loadUsage: readUsage,
      loadBalance: readBalance,
      loadSpend: readSpend,
      subscribeAccount,
      signIn,
      canSignIn,
    }) {
      const [state, setState] = useState({
        usage: null,
        usageError: null,
        usageLoading: true,
        balance: null,
        balanceError: null,
        balanceLoading: true,
        spend: null,
        spendError: null,
        spendLoading: true,
        updatedAt: null,
      })
      const usageTicket = useRef(0)
      const balanceTicket = useRef(0)
      const spendTicket = useRef(0)
      const mounted = useRef(true)
      const lastLoad = useRef(0)
      const loading = state.usageLoading || state.balanceLoading || state.spendLoading

      const refreshUsage = async () => {
        const ticket = usageTicket.current + 1
        usageTicket.current = ticket
        const now = new Date()
        const from = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime()
        const to = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1).getTime()
        setState(previous => ({ ...previous, usageLoading: true, usageError: null }))
        try {
          const usage = await readUsage(from, to)
          if (ticket !== usageTicket.current) return false
          setState(previous => ({ ...previous, usageLoading: false, usage, usageError: null }))
          return true
        } catch (error) {
          if (ticket !== usageTicket.current) return false
          setState(previous => ({ ...previous, usageLoading: false, usageError: errorText(error) }))
          return false
        }
      }

      const refreshBalance = async () => {
        const ticket = balanceTicket.current + 1
        balanceTicket.current = ticket
        setState(previous => ({ ...previous, balanceLoading: true, balanceError: null }))
        try {
          const balance = await readBalance()
          if (ticket !== balanceTicket.current) return false
          setState(previous => ({ ...previous, balanceLoading: false, balance, balanceError: null }))
          return true
        } catch (error) {
          if (ticket !== balanceTicket.current) return false
          setState(previous => ({ ...previous, balanceLoading: false, balanceError: errorText(error) }))
          return false
        }
      }

      const refreshSpend = async () => {
        const ticket = spendTicket.current + 1
        spendTicket.current = ticket
        const now = new Date()
        const from = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime()
        const to = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1).getTime()
        setState(previous => ({ ...previous, spendLoading: true, spendError: null }))
        try {
          const spend = await readSpend(from, to, -now.getTimezoneOffset() * 60)
          if (ticket !== spendTicket.current) return false
          setState(previous => ({ ...previous, spendLoading: false, spend, spendError: null }))
          return true
        } catch (error) {
          if (ticket !== spendTicket.current) return false
          setState(previous => ({ ...previous, spendLoading: false, spendError: errorText(error) }))
          return false
        }
      }

      const refreshAll = async () => {
        lastLoad.current = Date.now()
        const [usageOk, balanceOk, spendOk] = await Promise.all([
          refreshUsage(),
          refreshBalance(),
          refreshSpend(),
        ])
        if (!mounted.current) return
        if (usageOk && balanceOk && spendOk) {
          setState(previous => ({ ...previous, updatedAt: Date.now() }))
        }
      }

      useEffect(() => {
        mounted.current = true
        void refreshAll()
        return () => {
          mounted.current = false
          usageTicket.current += 1
          balanceTicket.current += 1
          spendTicket.current += 1
        }
      }, [])

      useEffect(() => subscribeAccount((event) => {
        if (event.type === 'refresh') {
          void refreshBalance()
          void refreshSpend()
          return
        }
        if (event.status === 'signed-out') {
          balanceTicket.current += 1
          spendTicket.current += 1
          setState(previous => ({
            ...previous,
            balance: { status: 'signed-out' },
            balanceError: null,
            balanceLoading: false,
            spend: { status: 'signed-out', amounts: [] },
            spendError: null,
            spendLoading: false,
          }))
          return
        }
        if (event.status === 'credential-stored' && !event.reset) {
          void refreshBalance()
          void refreshSpend()
          return
        }
        setState(previous => ({
          ...previous,
          balance: null,
          balanceError: null,
          balanceLoading: true,
          spend: null,
          spendError: null,
          spendLoading: true,
        }))
        void refreshBalance()
        void refreshSpend()
      }), [])

      useEffect(() => {
        let timer
        const schedule = () => {
          const now = new Date()
          const next = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1, 0, 0, 1)
          timer = setTimeout(() => {
            void refreshAll()
            schedule()
          }, Math.max(1000, next.getTime() - Date.now()))
        }
        schedule()
        return () => { clearTimeout(timer) }
      }, [])

      useEffect(() => {
        const maybeRefresh = () => {
          if (document.visibilityState !== 'visible') return
          if (Date.now() - lastLoad.current < 30_000) return
          void refreshAll()
        }
        const onVisibility = () => { maybeRefresh() }
        document.addEventListener('visibilitychange', onVisibility)
        window.addEventListener('focus', maybeRefresh)
        return () => {
          document.removeEventListener('visibilitychange', onVisibility)
          window.removeEventListener('focus', maybeRefresh)
        }
      }, [])

      const locale = getLocale()
      const usage = state.usage
      const dateLabel = formatDate(usage && typeof usage.from === 'number' ? usage.from : Date.now(), locale)

      return h('div', { className: 'dsh-usage-page' },
        h('style', null, styles),
        h('div', { className: 'dsh-usage-scroll' },
          h('div', { className: 'dsh-usage-content', 'aria-busy': loading },
            h('header', { className: 'dsh-usage-heading', 'data-window-drag': true },
              h('div', { className: 'dsh-usage-titleblock' },
                h('h1', null, t('title')),
                h('p', { className: 'dsh-usage-subtitle' }, t('subtitle')),
                h('div', { className: 'dsh-usage-updated', role: 'status', 'aria-live': 'polite' },
                  state.updatedAt === null ? '' : t('updatedAt', { time: formatTime(state.updatedAt, locale) }))),
              h('button', {
                type: 'button',
                className: 'dsh-usage-refresh',
                disabled: loading,
                'aria-busy': loading,
                onClick: () => { void refreshAll() },
              }, loading ? t('refreshing') : t('refresh'))),
            loading
              ? h('div', {
                  className: 'dsh-usage-progress',
                  role: 'progressbar',
                  'aria-label': t('refreshing'),
                }, h('span'))
              : h('div', { className: 'dsh-usage-progress dsh-usage-progressIdle', 'aria-hidden': 'true' }),
            h('div', { className: 'dsh-usage-grid' },
              h(UsageCard, {
                t,
                dateLabel,
                locale,
                usage: state.usage,
                loading: state.usageLoading,
                error: state.usageError,
              }),
              h(SpendCard, {
                t,
                locale,
                spend: state.spend,
                loading: state.spendLoading,
                error: state.spendError,
                signIn,
                canSignIn,
              }),
              h(BalanceCard, {
                t,
                locale,
                balance: state.balance,
                loading: state.balanceLoading,
                error: state.balanceError,
                signIn,
                canSignIn,
              })))))
    }

    const readRoute = async (route, params) => {
      const url = new URL(route, document.baseURI)
      for (const [name, value] of Object.entries(params)) {
        if (value === undefined || value === null) continue
        url.searchParams.set(name, String(value))
      }
      const response = await fetch(url, {
        method: 'GET',
        credentials: 'include',
        cache: 'no-store',
        headers: { accept: 'application/json' },
      })
      const text = await response.text()
      let body
      try {
        body = JSON.parse(text)
      } catch {
        throw new Error(`unexpected response (HTTP ${response.status})`)
      }
      if (!response.ok) throw new Error(body?.error?.message || `HTTP ${response.status}`)
      if (!body || body.ok !== true || !body.value) {
        throw new Error(body?.error?.message || 'invalid response')
      }
      return body.value
    }

    const loadUsage = (from, to) => readRoute(USAGE_ROUTE, { from, to })
    const loadSpend = (from, to, timezoneOffsetSeconds, locale, version) => readRoute(SPEND_ROUTE, {
      from,
      to,
      tz: timezoneOffsetSeconds,
      locale,
      version,
    })

    const loadBalance = async (ctx) => {
      const account = ctx.get('remote.account') ?? ctx.get('remote')?.account
      if (account === undefined || typeof account.getBalance !== 'function') {
        throw new Error('the account service is unavailable')
      }
      const locale = ctx.locale.getSnapshot().active
      const accountUi = ctx.get('accountUi')
      let metadata
      if (accountUi !== undefined && typeof accountUi.clientMetadata === 'function') {
        metadata = accountUi.clientMetadata(locale)
      } else {
        const version = currentClientVersion()
        if (version === undefined) throw new Error('the client version is unavailable')
        metadata = {
          version,
          locale,
          timezoneOffsetSeconds: -new Date().getTimezoneOffset() * 60,
        }
      }
      const result = await account.getBalance(metadata)
      if (!result || result.ok !== true) {
        throw new Error(result?.error?.message || 'the account balance request failed')
      }
      const value = result.value
      if (value === null || value === undefined) return { status: 'signed-out' }
      if (value.status === 'ready') {
        return {
          status: 'ready',
          normalWallets: Array.isArray(value.value) ? value.value : [],
          bonusWallets: Array.isArray(value.bonusWallets) ? value.bonusWallets : [],
        }
      }
      return { status: 'failed' }
    }

    return {
      inject: ['slots', 'locale'],
      apply(ctx) {
        ctx.effect(() => ctx.locale.register(NS, { en, zh }), 'usage-overview: dictionaries')
        const t = ctx.locale.bind(NS)
        const readBalance = () => loadBalance(ctx)
        const readSpend = (from, to, timezoneOffsetSeconds) => loadSpend(
          from,
          to,
          timezoneOffsetSeconds,
          ctx.locale.getSnapshot().active,
          currentClientVersion(),
        )

        const accountListeners = new Set()
        const publishAccountEvent = (event) => {
          for (const listener of [...accountListeners]) {
            try {
              listener(event)
            } catch (error) {
              console.error('[usage-overview] account listener failed:', error)
            }
          }
        }
        const subscribeAccount = (listener) => {
          accountListeners.add(listener)
          return () => { accountListeners.delete(listener) }
        }
        let lastAccountStatus
        let accountStatusKnown = false
        ctx.effect(() => {
          const offChange = ctx.on('account-ui/change', (state, reset) => {
            const status = state?.view?.status
            if (reset === true || !accountStatusKnown || status !== lastAccountStatus) {
              accountStatusKnown = true
              lastAccountStatus = status
              publishAccountEvent({ type: 'change', status, reset: reset === true })
            }
          })
          const offRefresh = ctx.on('account-ui/refresh', () => {
            publishAccountEvent({ type: 'refresh' })
          })
          return () => {
            offChange()
            offRefresh()
            accountListeners.clear()
          }
        }, 'usage-overview: account events')

        const getLocale = () => ctx.locale.getSnapshot().active
        const canSignIn = () => {
          const action = ctx.get('accountSignIn')
          return action !== undefined && typeof action.open === 'function'
        }
        const signIn = () => {
          const action = ctx.get('accountSignIn')
          if (action !== undefined && typeof action.open === 'function') action.open()
        }

        ctx.slots.inject('main', () => ctx.slots.register({
          name: 'main',
          key: PANEL_ID,
          locale: NS,
          inject: () => ({
            getLocale,
            loadUsage,
            loadBalance: readBalance,
            loadSpend: readSpend,
            subscribeAccount,
            signIn,
            canSignIn,
          }),
        }, UsagePage))

        ctx.slots.inject('sidebar.panellist', () => ctx.slots.register({
          name: 'sidebar.panellist',
          id: PANEL_ID,
          order: 20,
          locale: NS,
          label: () => t('panel'),
        }, UsageIcon))
      },
    }
  },
})
