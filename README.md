# DSH 插件集合

[DeepSeek Harness](https://github.com/deepseek-ai/deepseek-harness)（DSH）的插件集合。每个插件独立维护在 `plugins/` 目录中，提供中英文 README，可以单独安装，互不依赖。

English: [README.en.md](README.en.md)

## 插件

| 插件 | 版本 | 说明 |
| --- | --- | --- |
| [用量与余额](plugins/usage-overview/README.zh.md) | 1.0.2 | 在左侧栏增加“用量与余额”页面：今日本机 DSH token 用量、DeepSeek 平台今日消耗金额与账户余额。 |

## 安装

要求 DSH `^0.3.0-rc.3`，且 DSH 能调用 `pnpm` 完成包安装。

### 方式一：在 DSH 中直接安装（Git）

打开 **Plugins**，选择 **Add plugin**，粘贴：

```text
git+https://github.com/zloveh/dsh-plugins.git#main&path:/plugins/usage-overview
```

DSH 会从仓库的 `plugins/usage-overview` 目录安装该插件。上面的写法跟随 `main` 分支；如需可复现的安装，可以使用 [`index.json`](index.json) 中该版本固定的完整 commit：

```text
git+https://github.com/zloveh/dsh-plugins.git#f8330dfb4461a6c243406dbdcf87ff2596dc08c9&path:/plugins/usage-overview
```

### 方式二：通过插件索引安装

1. 在 **Plugins** → **Experimental plugins** 中启用 **Custom plugin indexes**。
2. 打开 **Discover**，选择 **Add index source**，填入 Git 仓库地址（**Index file path** 和 **Git ref** 留空，以读取默认分支根目录的 `index.json`）：

   ```text
   git+ssh://git@github.com/zloveh/dsh-plugins.git
   ```

   或者使用 HTTPS：

   ```text
   git+https://github.com/zloveh/dsh-plugins.git
   ```

3. 找到 **用量与余额**，选择 **Install** 并确认安装来源。

如果 Git 访问不可用，可以使用 jsDelivr 镜像作为 JSON 索引源：

```text
https://cdn.jsdelivr.net/gh/zloveh/dsh-plugins@main/index.json
```

> `raw.githubusercontent.com` 在部分网络环境会超时，因此本仓库的安装说明使用 Git 仓库地址或 jsDelivr 镜像；两者读取的是同一份 `index.json`。

索引中的每个版本都固定到完整的 Git commit，升级插件时需要更新索引。

### 方式三：从本地目录安装

```sh
git clone https://github.com/zloveh/dsh-plugins.git
```

然后在 DSH 的 **Add plugin** 中填写插件目录的绝对路径，例如：

```text
/absolute/path/to/dsh-plugins/plugins/usage-overview
```

## 仓库结构

```text
.
├── index.json            # DSH 插件索引（format 1）
└── plugins/
    └── usage-overview/   # 用量与余额（@zloveh/dsh-usage-overview）
```

## 维护索引

`index.json` 是 DSH 的插件索引（format 1）。新增或升级插件时：

1. 在 `plugins/<name>/` 中完成插件，先提交插件代码。
2. 在 `index.json` 的 `plugins` 数组中加入或更新条目；`name` 必须与插件的 `package.json` 包名一致。
3. 将 `versions[].source` 的 `commit` 固定为包含该版本代码的完整 commit，并填写可选的 `path`。
4. 用 DSH 的索引校验器确认 `index.json` 合法后再提交。

## 许可证

[MIT](LICENSE)
