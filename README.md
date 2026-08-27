# DSH Plugin Governor Extension

English | [中文](README.zh.md)

为 DeepSeek Harness 提供插件统一治理：白名单、用户维护的 P0–P3 优先级、已识别冲突的自动裁决，以及由外部守护器执行的安全试运行与自动回滚。

![插件管理页面](plugin-management.png)

## 能做什么

- 白名单始终优先，避免关键插件被普通策略关闭。
- 不会根据插件名称猜测冲突；搜索提供商的选择仍交给 DSH 和模型。
- P0–P3 会被保存为用户偏好，供未来具有明确冲突声明的插件参与裁决。
- Runtime tool admission can deny named tools and enforce per-tool call and concurrency limits before a tool body executes.
- 保存策略后，`dsh-autostart` 会重启候选版本并观察 30 秒；进程退出或本地 HTTP 健康检查失败，就恢复上一份可用策略并重启。
- 在 **设置 → 插件 → 插件管理** 页面中直接维护启用状态、白名单和优先级。

## 安装

### 标准 Bundle（无需改源码）

```powershell
dsh plugin --profile web add github:Ghost011118/dsh-plugin-governor-extension
```

这会安装 `plugin-governor-runtime`，可在 Profile 的 `cordis.patch.yml` 中配置运行时工具调用规则：

```yaml
- id: plugin-governor-runtime
  config:
    runtimeGate:
      deny: ["dangerous_tool"]
      maxCallsPerTool: 20
      maxConcurrentPerTool: 4
```

标准 Bundle 不会修改 DSH 源码；启动前插件准入、白名单和治理设置页仍在下面的补丁安装路径中，正在迁移为 Bundle 兼容实现。

本扩展当前固定适配 DeepSeek Harness 提交 `b150a551b8d465e31e418e1b2eaf5e79bbb7d28e`。先取得对应 DSH 源码，然后在本仓库根目录运行：

```powershell
.\install.ps1 -DshPath C:\path\to\deepseek-harness
```

脚本会先逐个验证补丁，再应用全部补丁；不会在补丁无法干净应用时修改你的 DSH 工作区。

## 健康检查边界

30 秒试运行检查 DSH 进程和本地网页是否持续可用，并不发送真实 LLM 消息。真实消息可能消耗额度或调用外部工具，不能作为默认的无感探针。

## Runtime gate configuration

Add this to the existing `timeout-policy` Loader entry in your DSH patch. Omit
the block to keep the existing behavior unchanged.

```yaml
config:
  runtimeGate:
    deny: ["dangerous_tool"]
    maxCallsPerTool: 20
    maxConcurrentPerTool: 4
```

## 内容

- `patches/`：按依赖顺序导出的三个 DSH 补丁。
- `autostart/dsh-web-launcher.ps1`：外部守护、受控重启和回滚脚本。
- `plugin-management.png`：真实插件管理页面预览。

中文规则说明见[插件治理指南](docs/plugin-governor.zh.md)。

## 来源与许可

本项目是对 [DeepSeek Harness](https://github.com/deepseek-ai/deepseek-harness) 的扩展补丁，不分发完整 DSH 源码。应用补丁后的 DSH 仍受其原始许可证和第三方声明约束。
