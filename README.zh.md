# DSH Plugin Governor Extension

[English](README.md) | 中文

面向 DeepSeek Harness 的开源插件治理扩展：现在提供可安装的运行时工具调用规则；完整补丁版还提供启动前插件准入、设置页、受控重启和自动回滚。

![插件管理页面](plugin-management.png)

## 为什么需要它

插件越多，能力越多，但启动失败、策略冲突和恢复成本也会增加。本项目不根据相似名称猜测冲突，不把会消耗额度的真实模型消息当默认健康探针，并把恢复交给可能崩溃的 DSH 进程之外的守护器。

## 两种安装路径

| 路径 | 能力 | 状态 |
| --- | --- | --- |
| 标准 Bundle | 运行时工具 allow/deny、单工具调用次数和并发限制。 | 现在可安装 |
| 补丁版 + `dsh-autostart` | 启动前准入、白名单、P0-P3 偏好、策略试运行、设置页、重启健康检查和回滚。 | 固定适配指定 DSH 提交 |

### 标准 Bundle

```powershell
dsh plugin --profile web add github:Ghost011118/dsh-plugin-governor-extension
```

随后在 Profile 的 `cordis.patch.yml` 为 `plugin-governor-runtime` 写入规则：

```yaml
- id: plugin-governor-runtime
  config:
    runtimeGate:
      deny: [dangerous_tool]
      maxCallsPerTool: 20
      maxConcurrentPerTool: 4
```

Bundle 不修改 DSH 源码；还可使用 `dsh-plugin-governor show <profile目录>` 和 `dsh-plugin-governor set <profile目录> <policy.json>` 管理可移植策略文件。

### 完整补丁版

当前补丁固定适配 DSH 提交 `b150a551b8d465e31e418e1b2eaf5e79bbb7d28e`：

```powershell
.\install.ps1 -DshPath C:\path\to\deepseek-harness
```

安装器会先验证全部补丁，再修改目标工作区。`autostart/dsh-web-launcher.ps1` 需单独配置，用于守护重启和恢复。

## 回滚边界

补丁版保存策略后，启动器重启 DSH，等待本地 HTTP 200，再观察进程与网页 30 秒。启动或观察失败时，它恢复上一份策略并再次重启；默认不发送真实模型消息。

## 当前边界

- 标准 Bundle 在 DSH 提供公开的启动前 Hook 前，只负责可移植的运行时治理。
- 目前完整功能仍由补丁版提供。
- 不会仅根据 web-search 等名称推断冲突；搜索提供方选择仍交给 DSH 和模型。

详见[插件治理指南](docs/plugin-governor.zh.md)。

## 内容

- `cordis.patch.yml`、`index.js`：可安装 Bundle 与运行时闸门。
- `policy.js`、`bin/`：可移植策略校验与 CLI。
- `patches/`：完整补丁版。
- `autostart/`：Windows 外部守护与回滚路径。

## 许可说明

本仓库分发扩展代码和补丁，不分发完整 DeepSeek Harness；应用补丁后的 DSH 仍遵循其自身许可证和第三方声明。
