/**
 * A portable first layer of the Plugin Governor.
 *
 * DSH bundle patches are composed before the Loader starts.  A third-party
 * bundle cannot alter the already-composed profile rows, so boot admission is
 * deliberately not claimed here.  This module governs runtime tool calls on
 * the public `tools/execute` waterfall and needs no source patching.
 */

export const name = 'plugin-governor-runtime'
export const inject = ['tools']

function error(message, code) {
  return {
    content: [{ type: 'text', text: `Error: ${message}` }],
    isError: true,
    error: { message, info: { name: 'PluginGovernorError', code } },
  }
}

/**
 * @param {import('@deepseek-ai/cordis').Context} ctx
 * @param {{ runtimeGate?: { allow?: string[], deny?: string[], maxCallsPerTool?: number, maxConcurrentPerTool?: number } }} config
 */
export function apply(ctx, config = {}) {
  const gate = config.runtimeGate
  if (!gate) return
  const calls = new Map()
  const active = new Map()
  ctx.on('tools/execute', async (exec, next) => {
    const tool = exec.name
    if (gate.deny?.includes(tool) || (gate.allow && !gate.allow.includes(tool))) {
      return error(`tool ${JSON.stringify(tool)} is denied by plugin-governor runtime policy`, 'TOOL_DENIED')
    }
    const used = calls.get(tool) ?? 0
    if (gate.maxCallsPerTool !== undefined && used >= gate.maxCallsPerTool) {
      return error(`tool ${JSON.stringify(tool)} exceeded its call limit`, 'TOOL_CALL_LIMIT')
    }
    const running = active.get(tool) ?? 0
    if (gate.maxConcurrentPerTool !== undefined && running >= gate.maxConcurrentPerTool) {
      return error(`tool ${JSON.stringify(tool)} exceeded its concurrency limit`, 'TOOL_CONCURRENCY_LIMIT')
    }
    calls.set(tool, used + 1)
    active.set(tool, running + 1)
    try {
      return await next()
    } finally {
      active.set(tool, running)
    }
  })
}

export default apply
