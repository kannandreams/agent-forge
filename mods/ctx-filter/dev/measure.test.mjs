// Unit tests for reading ctx-filter's summaries. Run: node dev/measure.test.mjs
import assert from 'node:assert/strict'
import { countLines, parseSummary, plain, tokens } from '../hooks/measure.js'

let n = 0
const eq = (a, b, msg) => { assert.deepEqual(a, b, msg); n++ }

eq(countLines(''), 0)
eq(countLines('a'), 1)
eq(countLines('a\n'), 1)
eq(countLines('a\nb'), 2)
eq(countLines('a\nb\n'), 2)

eq(tokens(400), 100)
eq(plain('\x1b[31mFAILED\x1b[0m x'), 'FAILED x')

eq(parseSummary(
  'ctx-filter: command passed (exit 0, 2318 lines, 4s). Full log: /r/.claude/logs/ctx-filter/a-1-2.log\n--- last 5 lines ---\n5 passed'),
  { mode: 'pass', exit: 0, logPath: '/r/.claude/logs/ctx-filter/a-1-2.log' })

eq(parseSummary(
  'ctx-filter: exit 1. Showing 41 of 2318 lines: error lines with context, first 3, last 20.\n' +
  'If the cause is not clear below, read the full log: /r/x/b.log\n(or search it)\n---\nE  assert 1 == 2'),
  { mode: 'fail', exit: 1, logPath: '/r/x/b.log' })

eq(parseSummary(
  'ctx-filter: exit 2. This failure looks the same as the previous run of this command,\n' +
  'so the short summary may be missing the cause. Showing 75 of 900 lines,\n' +
  'with more context around each error line. Full log: /r/x/c.log\n---'),
  { mode: 'repeat', exit: 2, logPath: '/r/x/c.log' })

eq(parseSummary('3 passed in 0.01s'), { mode: 'full', exit: null, logPath: null })
eq(parseSummary(''), { mode: 'full', exit: null, logPath: null })

console.log(`measure: ${n} checks passed`)
