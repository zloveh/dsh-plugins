# DSH plugin collection

A collection of [DeepSeek Harness](https://github.com/deepseek-ai/deepseek-harness) (DSH) plugins. Each plugin lives in its own directory under `plugins/`, provides READMEs in English and Chinese, and can be installed independently.

Chinese: [README.md](README.md)

## Plugins

| Plugin | Version | Description |
| --- | --- | --- |
| [Usage & balance](plugins/usage-overview/README.md) | 1.0.2 | Adds a **Usage & balance** page to the left sidebar with today's local DSH token use, DeepSeek Platform spend, and account balance. |

## Installation

Requires DSH `^0.3.0-rc.3` and a `pnpm` executable available to DSH for package installation.

### Install directly from Git in DSH

Open **Plugins**, choose **Add plugin**, and paste:

```text
git+https://github.com/zloveh/dsh-plugins.git#main&path:/plugins/usage-overview
```

DSH installs the package from the repository's `plugins/usage-overview` directory. The spec above follows the `main` branch; for a reproducible install, use the full commit recorded for the version in [`index.json`](index.json):

```text
git+https://github.com/zloveh/dsh-plugins.git#f8330dfb4461a6c243406dbdcf87ff2596dc08c9&path:/plugins/usage-overview
```

### Install from the plugin index

1. Turn on **Custom plugin indexes** under **Plugins** → **Experimental plugins**.
2. Open **Discover**, select **Add index source**, and enter a Git repository address (leave **Index file path** and **Git ref** blank to read the root `index.json` on the default branch):

   ```text
   git+ssh://git@github.com/zloveh/dsh-plugins.git
   ```

   Or use HTTPS:

   ```text
   git+https://github.com/zloveh/dsh-plugins.git
   ```

3. Find **Usage & balance**, select **Install**, and confirm the source.

If Git access is unavailable, use the jsDelivr JSON mirror:

```text
https://cdn.jsdelivr.net/gh/zloveh/dsh-plugins@main/index.json
```

> `raw.githubusercontent.com` can time out on some networks, so the installation instructions use the Git repository or the jsDelivr mirror; both read the same `index.json`.

Every version in the index is pinned to a full Git commit; update the index when you release a plugin version.

### Install from a local directory

```sh
git clone https://github.com/zloveh/dsh-plugins.git
```

Then enter the absolute path to the plugin directory in DSH's **Add plugin**, for example:

```text
/absolute/path/to/dsh-plugins/plugins/usage-overview
```

## Repository layout

```text
.
├── index.json            # DSH plugin index (format 1)
└── plugins/
    └── usage-overview/   # Usage & balance (@zloveh/dsh-usage-overview)
```

## Maintaining the index

`index.json` is a DSH plugin index (format 1). To add or release a plugin:

1. Finish the plugin under `plugins/<name>/` and commit its code first.
2. Add or update its entry in the `plugins` array of `index.json`; `name` must equal the package name in the plugin's `package.json`.
3. Pin `versions[].source` to the full commit containing that version's code, with the optional `path` directory.
4. Validate `index.json` with DSH's index validator before committing.

## License

[MIT](LICENSE)
