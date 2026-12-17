English | [简体中文](README.zh.md)

# Usage & balance

A DeepSeek Harness (DSH) plugin that adds a **Usage & balance** entry to the left sidebar. Open it to see three cards:

- **Today's token use** — token counts aggregated from the local DSH Session logs for the current browser day.
- **Today's spend** — today's usage cost from the DeepSeek Platform's usage data for the signed-in account.
- **Account balance** — the current DeepSeek Platform recharge and bonus wallets shown by the signed-in account.

Use **Refresh** to read all three cards immediately. The page also re-reads the spend and balance when the account signs in, signs out, or changes, and refreshes all three cards when it regains focus after a pause or crosses local midnight. Token counts cover uncached input, cache reads, cache writes, and output, and are labeled with the number of Sessions that contributed. The spend card reports when no Platform spend is recorded; the balance card reports whether the account is signed out, the read failed, or no wallet is available.

## Installation

This plugin is part of the [zloveh/dsh-plugins](https://github.com/zloveh/dsh-plugins) collection and is published there as `@zloveh/dsh-usage-overview`. It requires DSH `^0.3.0-rc.3` and a `pnpm` executable available to DSH for package installation.

- **Directly from GitHub:** open **Plugins**, choose **Add plugin**, and enter `git+https://github.com/zloveh/dsh-plugins.git#main&path:/plugins/usage-overview`.
- **From the plugin index:** enable the experimental **Custom plugin indexes** bundle, open **Discover**, add the Git repository source `git+ssh://git@github.com/zloveh/dsh-plugins.git` (or `git+https://github.com/zloveh/dsh-plugins.git`), and install **Usage & balance**. If Git access is unavailable, use the JSON mirror `https://cdn.jsdelivr.net/gh/zloveh/dsh-plugins@main/index.json`.
- **From a local checkout:** clone the collection and enter the absolute path to `plugins/usage-overview` in **Add plugin**.

After installation, open **Usage & balance** in the left sidebar.

## Requirements

- A DSH Web or Desktop profile with the Session query service, the shipped DeepSeek account service, and network access to the configured Platform origin.
- Sign in to a DeepSeek account in Settings, or use the **Sign in** action on the spend or balance card when it is available, to see spend and wallet balances. Local token usage remains available while signed out.

## Limits

- Token use is computed from provider-reported usage samples in this machine's durable DSH Session logs. It is not a Platform invoice; Platform billing may differ because of pricing, rounding, grants, and usage outside DSH.
- Today's spend is read from the Platform's private usage-cost endpoint, the same data source the Platform usage page uses. This endpoint is not an official public API and may change; when it fails, the spend card shows an error instead of a guessed amount.
- Spend and token use describe different scopes: spend is the Platform account's reported usage cost for the day and may include calls from other clients and devices, while token use covers only this machine's DSH Sessions. Platform costs are reported to sub-cent precision and displayed with up to four decimal places.
- "Today" uses the browser's local midnight boundaries. The Host scans the complete Session corpus and attributes each usage change to the time of the event that reported it, so a request spanning midnight can be split between days.
- Fork-inherited Session history is used only to maintain replacement state and is not counted again in the child Session.
- A Session that cannot be read is counted and disclosed as a partial result. The card keeps the remaining Sessions' totals.
