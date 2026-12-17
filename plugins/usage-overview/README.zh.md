[English](README.md) | 简体中文

# 用量与余额

一个 DeepSeek Harness（DSH）插件，在左侧栏增加 **用量与余额** 入口。打开后可查看三张卡片：

- **今日 token 消耗**：按浏览器本地日期汇总的本机 DSH 会话 token 数量。
- **今日消耗金额**：已登录账户在 DeepSeek 平台用量数据中的今日消耗费用。
- **账户余额**：已登录账户在 DeepSeek 平台的充值余额与赠送余额。

点击 **刷新** 可立即重新读取三张卡片。账户登录、退出或切换时，页面也会重新读取消耗金额与余额；页面在暂停后重新获得焦点或跨过本地午夜时，会刷新全部三张卡片。token 数量包含未缓存输入、缓存读取、缓存写入和输出，并显示贡献数据的会话数量。消耗金额卡片会在平台没有今日消耗记录时给出提示；余额卡片会说明账户未登录、读取失败或没有可用钱包。

## 安装

本插件属于 [zloveh/dsh-plugins](https://github.com/zloveh/dsh-plugins) 插件集合，发布名为 `@zloveh/dsh-usage-overview`。要求 DSH `^0.3.0-rc.3`，并且 DSH 可以调用 `pnpm` 完成包安装。

- **直接从 GitHub 安装：** 打开 **Plugins**，选择 **Add plugin**，输入 `git+https://github.com/zloveh/dsh-plugins.git#main&path:/plugins/usage-overview`。
- **通过插件索引安装：** 启用实验性 **Custom plugin indexes** bundle，打开 **Discover**，添加 Git 仓库地址 `git+ssh://git@github.com/zloveh/dsh-plugins.git`（或 `git+https://github.com/zloveh/dsh-plugins.git`），然后安装 **用量与余额**。如果 Git 访问不可用，可以使用 JSON 镜像 `https://cdn.jsdelivr.net/gh/zloveh/dsh-plugins@main/index.json`。
- **从本地检出安装：** 克隆该集合，在 **Add plugin** 中填写 `plugins/usage-overview` 的绝对路径。

安装后，在左侧栏打开 **用量与余额**。

## 要求

- 一个带有 Session 查询服务、随附 DeepSeek 账户服务，并可访问所配置平台源的 DSH Web 或 Desktop profile。
- 在设置中登录 DeepSeek 账户，或在消耗金额/余额卡片提供 **登录** 操作时使用它，才能查看消耗金额与钱包余额。未登录时本机 token 用量仍可使用。

## 限制

- token 用量根据本机持久化 DSH 会话日志中模型服务商报告的用量样本计算，不是平台账单；由于计费方式、取整、赠送额度和 DSH 之外的用量，平台计费可能不同。
- 今日消耗金额读取自平台私有的用量成本接口，与平台用量页面使用的数据源相同。该接口不是公开 API，可能发生变化；读取失败时，消耗金额卡片会显示错误，而不是猜测金额。
- 消耗金额与 token 用量描述的范围不同：消耗金额是平台账户报告的当日用量成本，可能包含其他客户端与设备的调用；token 用量只覆盖本机的 DSH 会话。平台费用以亚分精度报告，页面最多显示四位小数。
- “今日”使用浏览器的本地午夜边界。Host 会扫描完整的 Session 语料，并把每次用量变化归到报告该变化的事件时间，因此跨越午夜的一次请求可能被拆分到两天。
- Fork 继承的 Session 历史只用于维护替换状态，不会在子 Session 中再次计入。
- 无法读取的 Session 会被计数并作为部分结果披露；卡片会保留其余 Session 的总计。
