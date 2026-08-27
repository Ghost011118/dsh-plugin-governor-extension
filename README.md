# DSH Plugin Governor Extension

English | [中文](README.zh.md)

An open DeepSeek Harness extension for safer plugin operations: runtime tool-call rules today, plus a companion patch series for boot-time plugin admission, Settings UI, supervised restart, and rollback.

![Plugin management settings](plugin-management.png)

## Why it exists

More DSH plugins make a profile more capable, but also make failed launches and competing policies harder to recover from. This project does not guess conflicts from names, does not send paid LLM messages as a default health probe, and keeps recovery outside the process that may have failed.

## Choose an installation path

| Path | What it provides | Status |
| --- | --- | --- |
| Standard bundle | Runtime tool-call allow/deny and per-tool call/concurrency limits. | Installable now |
| Companion patch series + `dsh-autostart` | Boot-time admission, whitelist, P0-P3 preferences, policy trials, Settings UI, restart health checks, and rollback. | Fixed to the documented DSH revision |

### Standard bundle

```powershell
dsh plugin --profile web add github:Ghost011118/dsh-plugin-governor-extension
```

Then add the runtime policy to the `plugin-governor-runtime` Loader entry in the profile's `cordis.patch.yml`:

```yaml
- id: plugin-governor-runtime
  config:
    runtimeGate:
      deny: [dangerous_tool]
      maxCallsPerTool: 20
      maxConcurrentPerTool: 4
```

The bundle does not modify DSH source. Its portable policy command is also available as `dsh-plugin-governor show <profile-dir>` and `dsh-plugin-governor set <profile-dir> <policy.json>`.

### Full companion extension

The current patch series targets DSH commit `b150a551b8d465e31e418e1b2eaf5e79bbb7d28e`:

```powershell
.\install.ps1 -DshPath C:\path\to\deepseek-harness
```

The installer validates every patch before changing the target worktree. Configure `autostart/dsh-web-launcher.ps1` separately to supervise restarts and recovery.

## Recovery boundary

For a staged policy, the companion launcher restarts DSH, waits for HTTP 200, then observes the process and local page for 30 seconds. A failed launch or failed observation restores the previous policy and restarts. It deliberately does not send a real model message as a health probe.

## Project status

- The standard bundle is intentionally limited to portable runtime governance until DSH exposes a public pre-Loader admission hook.
- The patch-series route remains the complete implementation today.
- Search-provider names alone are not treated as a conflict; provider selection remains with DSH and the model.

See the [Chinese governance guide](docs/plugin-governor.zh.md) for current policy rules and limits.

## Repository contents

- `cordis.patch.yml`, `index.js` — installable DSH bundle and runtime gate.
- `policy.js`, `bin/` — portable policy validation and CLI.
- `patches/` — companion DSH patch series.
- `autostart/` — external Windows supervisor and rollback path.

## Attribution

This repository distributes extension code and patches, not a copy of DeepSeek Harness. A patched DSH checkout remains subject to its own license and third-party notices.
