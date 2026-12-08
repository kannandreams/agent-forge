// Decides which Bash commands go through ctx-filter, and builds the
// rewritten command. Kept free of the mods API so it can be tested with
// plain Node: node dev/rewrite.test.mjs

// Commands whose output gets summarised. Start narrow: test runners only.
// Uncomment a group once you trust the summaries for the commands above it.
// Each entry is matched anywhere in the command, so "cd api && pytest -x"
// matches too.
export const NOISY = [
  // Test runners
  /(^|[\s;&|(])pytest([\s;&|)]|$)/,
  /(^|[\s;&|(])(uv run|poetry run|python -m) pytest([\s;&|)]|$)/,
  /(^|[\s;&|(])(npm|pnpm|yarn|bun) (run )?test([\s;&|)]|$)/,
  /(^|[\s;&|(])(npx )?(jest|vitest)([\s;&|)]|$)/,
  /(^|[\s;&|(])cargo (test|nextest)([\s;&|)]|$)/,
  /(^|[\s;&|(])go test([\s;&|)]|$)/,
  /(^|[\s;&|(])(mvn|\.\/mvnw)( \S+)* (test|verify)([\s;&|)]|$)/,
  /(^|[\s;&|(])(gradle|\.\/gradlew)( \S+)*[ :](test|check)([\s;&|)]|$)/,
  /(^|[\s;&|(])(bundle exec )?rspec([\s;&|)]|$)/,
  /(^|[\s;&|(])dotnet test([\s;&|)]|$)/,
  /(^|[\s;&|(])make (test|check)([\s;&|)]|$)/,

  // Builds and type checks
  // /(^|[\s;&|(])(npm|pnpm|yarn|bun) (run )?build([\s;&|)]|$)/,
  // /(^|[\s;&|(])cargo (build|check|clippy)([\s;&|)]|$)/,
  // /(^|[\s;&|(])(npx )?tsc([\s;&|)]|$)/,
  // /(^|[\s;&|(])(mvn|\.\/mvnw|gradle|\.\/gradlew)( \S+)* (build|package|compile)([\s;&|)]|$)/,
  // /(^|[\s;&|(])docker (build|compose build)([\s;&|)]|$)/,

  // Dependency installs
  // /(^|[\s;&|(])(npm (i|install|ci)|pnpm (i|install)|yarn( install)?|bun install)([\s;&|)]|$)/,
  // /(^|[\s;&|(])(pip|uv pip|uv) (install|sync)([\s;&|)]|$)/,
  // /(^|[\s;&|(])poetry install([\s;&|)]|$)/,

  // Linters
  // /(^|[\s;&|(])(npx )?eslint([\s;&|)]|$)/,
  // /(^|[\s;&|(])ruff check([\s;&|)]|$)/,
]

// Commands that must never be wrapped: they keep running, wait for input,
// or need their output streamed.
export const NEVER = [
  /(^|\s)--watch(\s|=|$)/,
  /(^|\s)-w(\s|$)/,
  /(^|[\s;&|(])(npm|pnpm|yarn|bun) (run )?(dev|start|serve)(\s|$)/,
  /(^|\s)--ui(\s|$)/,
]

// Single-quote a string for bash.
export const quote = (s) => "'" + s.replace(/'/g, "'\\''") + "'"

// Path of the script inside this plugin.
function scriptPath() {
  try {
    const url = new URL('../bin/ctx-filter', import.meta.url)
    if (url.protocol === 'file:') return decodeURIComponent(url.pathname)
  } catch {}
  return 'ctx-filter' // fall back to PATH
}

// Returns the original command inside a command rewrite() built, or null when
// the command is not one. A permission check can send the wrapped command back
// as is; the savings pane still measures it.
export function unwrap(command) {
  if (typeof command !== 'string') return null
  const m = command.match(/^if __ctx_log=[^\n]*\n[\s\S]*\nelse\n([\s\S]*)\nfi$/)
  return m ? m[1] : null
}

// Returns the rewritten command, or null to leave the command alone.
export function rewrite(command, opts = {}) {
  if (typeof command !== 'string') return null
  const cmd = command.trim()
  if (!cmd) return null
  if (opts.background) return null                    // run_in_background: output is read later
  if (/^CTX_RAW=1(\s|$)/.test(cmd)) return null       // escape hatch: full output
  if (cmd.includes('__ctx_log=')) return null        // already wrapped (a path may say ctx-filter)
  if (/(^|[^|])\|([^|]|$)/.test(cmd)) return null     // already piped (| head, | grep ...)
  if (/(^|[^0-9&>])>[^&]/.test(cmd.replace(/2>&1/g, ''))) return null // already redirected to a file
  if (NEVER.some((re) => re.test(cmd))) return null
  if (!NOISY.some((re) => re.test(cmd))) return null

  const bin = quote(opts.bin ?? scriptPath())
  // The original command runs inside { } in Claude's own shell, so cd,
  // variables and functions behave as they would without the mod.
  // The newline before } lets a command end with a comment.
  return [
    `if __ctx_log="$(bash ${bin} --new-log)"; then`,
    `{ ${cmd}`,
    `} >"$__ctx_log" 2>&1; bash ${bin} --summarize "$__ctx_log" $? ${quote(cmd)}`,
    `else`,
    cmd,
    `fi`,
  ].join('\n')
}
