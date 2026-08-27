# DSH Plugin Governor Extension

[English](README.md) | 中文

这是 DeepSeek Harness 的独立插件治理扩展：统一管理插件白名单、P0–P3 优先级、受控试运行，以及异常后的自动回滚。

![插件管理页面](plugin-management.png)

## 能做什么

- 白名单始终优先，避免关键插件被普通策略关闭。
- 不会根据插件名称猜测冲突；搜索提供商的选择仍交给 DSH 和模型。
- P0–P3 会保存为用户偏好，供未来具有明确冲突声明的插件参与裁决。
- 运行时调用闸门可在工具函数执行前拒绝指定工具，并限制单工具调用次数和并发数。
- 保存策略后，守护器重启候选版本并观察 30 秒；异常时恢复上一份可用策略并重启。

详细规则和健康检查边界见[插件治理指南](docs/plugin-governor.zh.md)。

## 安装

当前扩展固定适配 DeepSeek Harness 提交 `b150a551b8d465e31e418e1b2eaf5e79bbb7d28e`：

```powershell
.\install.ps1 -DshPath C:\path\to\deepseek-harness
```

补丁无法干净应用时，安装脚本不会修改你的 DSH 工作区。

## 运行时调用闸门配置

在 DSH 的 `timeout-policy` Loader 条目中添加以下配置；省略该区块时保持现有行为不变：

```yaml
config:
  runtimeGate:
    deny: ["dangerous_tool"]
    maxCallsPerTool: 20
    maxConcurrentPerTool: 4
```
