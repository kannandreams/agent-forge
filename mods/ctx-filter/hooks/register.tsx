// ctx-filter mod: sends noisy Bash commands (tests first) through
// bin/ctx-filter, so Claude reads a short summary instead of thousands of
// lines. The full output is saved under .claude/logs/ctx-filter/.
//
// Which commands are wrapped: see NOISY and NEVER in ./rewrite.js.
// If the rewrite throws, Claude Code skips the hook and the command runs
// unfiltered. If measuring a run fails, the command's result is unchanged.
//
// The savings pane (/ctx-filter) compares each run's full output with what
// Claude read. Token counts are estimates: characters divided by four.

import { atom, read, update } from 'claude-code'
import type { EngineInterface as Engine, Register, ToolCallResult } from 'claude-code'

import type { Preview, Run } from '../types'
import { countLines, parseSummary, plain, tokens } from './measure.js'
import { rewrite, unwrap } from './rewrite.js'

const PANE = 'ctx-filter'
const COMMAND = 'ctx-filter'
const TITLE = 'Context saved'
const PREVIEW_LINES = 12
const MAX_READ = 4 * 1024 * 1024

// Change a tag when the stored shape changes: an older value is then dropped.
// Every write spells lasts: 'transcript' inline, so a resumed session keeps
// its runs. The engine reads that spelling from the source, so no constant.
const runs = atom({ plugin: 'ctx-filter', key: 'runs' } as const, [], {
  shape: 'runs-1',
})
const preview = atom({ plugin: 'ctx-filter', key: 'preview' } as const, [], {
  shape: 'preview-1',
})

type Full = { lines: number; chars: number; head: string[] }

// Reads the full log. Past 4 MiB it reads the first 4 MiB and scales.
async function measureLog($: Engine, path: string): Promise<Full> {
  const { size } = await $.fs.stat(path)
  const text = plain(await (size > MAX_READ ? $.fs.read(path, { length: MAX_READ }) : $.fs.read(path)))
  const lines = countLines(text)
  const head = text.split('\n', PREVIEW_LINES)
  if (size <= MAX_READ) return { lines, chars: text.length, head }
  const scale = size / MAX_READ
  return { lines: Math.round(lines * scale), chars: Math.round(text.length * scale), head }
}

// What Claude read: core's own rendering of the result when present.
function shownText(ran: ToolCallResult): string | null {
  if (ran.deny !== undefined) return null
  if (typeof ran.text === 'string') return ran.text
  const r = ran.result as { stdout?: unknown; stderr?: unknown } | undefined
  if (r && typeof r === 'object') {
    return [r.stdout, r.stderr].filter(s => typeof s === 'string' && s).join('\n')
  }
  return typeof ran.result === 'string' ? ran.result : null
}

async function record($: Engine, command: string, id: string, ran: ToolCallResult) {
  const text = shownText(ran)
  if (text === null) return
  const shown = plain(text)
  const summary = parseSummary(shown)
  const full: Full = summary.logPath
    ? await measureLog($, summary.logPath)
    : { lines: countLines(shown), chars: shown.length, head: shown.split('\n', PREVIEW_LINES) }

  const run: Run = {
    id,
    command,
    mode: summary.mode,
    exit: summary.exit ?? (ran.isError ? 1 : 0),
    at: Date.now(),
    rawLines: full.lines,
    rawChars: full.chars,
    shownLines: countLines(shown),
    shownChars: shown.length,
  }
  const before = await read($, runs)
  const after = await update($, runs, list => [...list, run].slice(-50), { lasts: 'transcript' })
  await update($, preview, () => [{ id, rawHead: full.head, shown: shown.split('\n', PREVIEW_LINES) }], { lasts: 'transcript' })

  const raw = after.reduce((n, r) => n + r.rawChars, 0)
  const read_ = after.reduce((n, r) => n + r.shownChars, 0)
  $.ui.status(`ctx-filter: ~${short(tokens(raw - read_))} tokens kept out (${pct(raw - read_, raw)}%)`)
  if (before.length === 0) void $.ui.open({ id: PANE, title: TITLE })
}

// Formatting.
const group = (n: number) => String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, ',')
const short = (n: number) =>
  n < 1000 ? String(n) : n < 1e6 ? `${(n / 1000).toFixed(1)}k` : `${(n / 1e6).toFixed(1)}M`
// Rounds down, so the pane never claims more than was kept out.
const pct = (part: number, whole: number) => (whole > 0 ? Math.floor((100 * part) / whole) : 0)
const bar = (width: number, part: number, whole: number) => {
  const n = whole > 0 ? Math.round((part / whole) * width) : 0
  return '█'.repeat(part > 0 ? Math.max(1, n) : 0)
}
const clip = (s: string, width: number) => (s.length > width ? s.slice(0, Math.max(1, width - 1)) + '…' : s)
const pad = (s: string, width: number) => (s.length >= width ? s : s + ' '.repeat(width - s.length))

const MODE: Record<Run['mode'], { mark: string; color?: string; label: string }> = {
  pass: { mark: '✓', color: 'green', label: 'passed: one line and the last 5' },
  fail: { mark: '✗', color: 'red', label: 'failed: error lines with context' },
  repeat: { mark: '✗', color: 'yellow', label: 'same failure again: shown at length' },
  full: { mark: '·', label: 'small output: shown in full' },
}

export const register: Register = on => {
  on('session.start', async ($, e, next) => {
    await $.command.register({
      name: COMMAND,
      description: 'Show how much test output ctx-filter kept out of the context',
    })
    return next(e)
  })

  on('command.run', { command: COMMAND }, async $ => {
    await $.ui.open({ id: PANE, title: TITLE })
    return { text: 'ctx-filter savings pane opened.' }
  })

  on('tool.call', { tool: 'Bash' }, async ($, e, next) => {
    // Already wrapped: a permission check sent the rewritten command back.
    const original = unwrap(e.command)
    if (original !== null) {
      const ran = await next(e)
      await record($, original, e.tool_use_id, ran).catch(() => undefined)
      return ran
    }

    const command = rewrite(e.command, { background: e.run_in_background === true })
    if (!command) return next(e)
    const ran = await next({ ...e, command })
    await record($, e.command, e.tool_use_id, ran).catch(() => undefined)
    return ran
  })

  on('ui.render', { component: 'Pane', requestId: PANE }, async ($, e) => {
    const { Box, Button, Text } = $.ui.resolve(e)
    const list = await read($, runs)
    const width = Math.max(20, e.props?.bodyColumns ?? 48)
    const last = list[list.length - 1]

    if (!last) {
      return (
        <Box flexDirection="column">
          <Text dimColor>No filtered commands yet.</Text>
          <Text dimColor>Run a test command, such as `pytest` or `npm test`.</Text>
          <Text dimColor>Each run shows its full output beside what Claude read.</Text>
        </Box>
      )
    }

    const raw = list.reduce((n, r) => n + r.rawChars, 0)
    const shown = list.reduce((n, r) => n + r.shownChars, 0)
    const kept = raw - shown
    const failed = list.filter(r => r.mode === 'fail' || r.mode === 'repeat').length
    const barWidth = Math.min(32, width - 2)

    const lastMode = MODE[last.mode]
    const [view] = (await read($, preview)).filter(p => p.id === last.id)
    const lineWidth = width - 2
    const numWidth = Math.max(group(last.rawLines).length, group(last.shownLines).length)

    return (
      <Box flexDirection="column">
        <Text bold>
          ~{short(tokens(kept))} of ~{short(tokens(raw))} tokens kept out{' '}
          <Text color="green">({pct(kept, raw)}%)</Text>
        </Text>
        <Text>
          <Text color="green">{bar(barWidth, kept, raw)}</Text>
          <Text dimColor>{bar(barWidth, shown, raw)}</Text>
        </Text>
        <Text dimColor>
          {list.length} {list.length === 1 ? 'run' : 'runs'} · {failed} failed · Claude read ~
          {short(tokens(shown))} tokens
        </Text>
        <Text> </Text>

        <Text bold>Latest: {clip(last.command, width - 8)}</Text>
        <Text color={lastMode.color} dimColor={!lastMode.color}>
          {lastMode.mark} {lastMode.label}
        </Text>
        <Text>
          {pad('Full output', 12)} {group(last.rawLines).padStart(numWidth)} lines ~
          {short(tokens(last.rawChars))} tok
        </Text>
        <Text color="red">{bar(barWidth, last.rawChars, last.rawChars)}</Text>
        <Text>
          {pad('Claude read', 12)} {group(last.shownLines).padStart(numWidth)} lines ~
          {short(tokens(last.shownChars))} tok
        </Text>
        <Text color="green">{bar(barWidth, last.shownChars, last.rawChars)}</Text>
        <Text bold color="green">
          Kept out: {pct(last.rawChars - last.shownChars, last.rawChars)}%
        </Text>

        {view && last.mode !== 'full' && (
          <Box flexDirection="column">
            <Text> </Text>
            <Text bold color="red">
              Before: full output, first {view.rawHead.length} of {group(last.rawLines)} lines
            </Text>
            {view.rawHead.map(line => (
              <Text dimColor>│ {clip(line, lineWidth)}</Text>
            ))}
            <Text> </Text>
            <Text bold color="green">
              After: what Claude read, first {view.shown.length} of {group(last.shownLines)} lines
            </Text>
            {view.shown.map(line => (
              <Text>│ {clip(line, lineWidth)}</Text>
            ))}
          </Box>
        )}

        {list.length > 1 && (
          <Box flexDirection="column">
            <Text> </Text>
            <Text bold>History</Text>
            {list
              .slice(-10)
              .reverse()
              .map(r => (
                <Text>
                  <Text color={MODE[r.mode].color} dimColor={!MODE[r.mode].color}>
                    {MODE[r.mode].mark}
                  </Text>{' '}
                  {pad(clip(r.command, Math.max(8, width - 26)), Math.max(8, width - 26))}{' '}
                  <Text dimColor>
                    {group(r.rawLines)}→{group(r.shownLines)}
                  </Text>{' '}
                  <Text color="green">-{pct(r.rawChars - r.shownChars, r.rawChars)}%</Text>
                </Text>
              ))}
          </Box>
        )}

        <Text> </Text>
        <Box>
          <Button
            key="clear"
            label="Clear"
            onPress={async () => {
              await update($, runs, () => [], { lasts: 'transcript' })
              await update($, preview, () => [], { lasts: 'transcript' })
              $.ui.status(undefined)
            }}
          />
          <Text dimColor> Tokens are estimates: characters ÷ 4.</Text>
        </Box>
      </Box>
    )
  })
}
