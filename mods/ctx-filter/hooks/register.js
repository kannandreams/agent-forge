// ctx-filter mod: sends noisy Bash commands (tests first) through
// bin/ctx-filter, so Claude reads a short summary instead of thousands of
// lines. The full output is saved under .claude/logs/ctx-filter/.
//
// Which commands are wrapped: see NOISY and NEVER in ./rewrite.js.
// If this hook throws, Claude Code skips it and the command runs unfiltered.

import { rewrite } from './rewrite.js'

export function register(on) {
  on('tool.call', { tool: 'Bash' }, async ($, e, next) => {
    const command = rewrite(e.command, { background: e.run_in_background === true })
    if (!command) return next(e)
    return next({ ...e, command })
  })
}
