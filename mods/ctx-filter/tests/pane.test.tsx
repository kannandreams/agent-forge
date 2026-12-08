import { expect, test } from 'claude-code/testing'
import type { On } from 'claude-code'

import { rewrite } from '../hooks/rewrite.js'

const PANE = {
  plugin: 'ctx-filter',
  component: 'Pane',
  requestId: 'ctx-filter',
  props: {
    title: 'Context saved',
    isFocused: false,
    bodyColumns: 60,
    placement: 'dock',
    scroll: { offset: 0, bodyRows: 40 },
    view: {},
  },
} as const

const LOG = '/repo/.claude/logs/ctx-filter/run.log'
const FULL = Array.from({ length: 2000 }, (_, i) => `tests/test_x.py::test_${i} PASSED`).join('\n') + '\n'
const SUMMARY = [
  'ctx-filter: exit 1. Showing 4 of 2000 lines: error lines with context, first 3, last 20.',
  `If the cause is not clear below, read the full log: ${LOG}`,
  '---',
  'E  AssertionError: assert 1 == 2',
].join('\n')

// Stands in for the engine: answers Bash with what a run printed, serves the
// full log from memory, and records the command it was asked to run.
function engine(on: On, stdout: string, ran: string[] = []) {
  on('ui.open', () => ({ value: { isPlaced: true } }))
  on('ui.status', () => ({ value: undefined }))
  on('fs.stat', (_, e) =>
    e.path === LOG
      ? { value: { kind: 'file', size: FULL.length, mtimeMs: 0, isLink: false, resolve: false } }
      : { deny: 'not found' },
  )
  on('fs.read', (_, e) => (e.path === LOG ? { value: FULL } : { deny: 'not found' }))
  on('tool.call', (_, e) => {
    const input = e as unknown as { command?: string }
    ran.push(input.command ?? '')
    return { result: { stdout, stderr: '', interrupted: false } }
  })
  return ran
}

const text = async (ui: { find(q: object): Promise<{ text?: string } | undefined> }, re: RegExp) =>
  (await ui.find({ type: 'Text', text: re }))?.text

test('a filtered failure shows the full output against what Claude read', async ($, on) => {
  const ran = engine(on, SUMMARY)
  await $.tool.call({ tool: 'Bash', command: 'make test' })
  expect(ran[0]).toMatch(/ctx-filter/)

  for (const surface of ['terminal', 'desktop'] as const) {
    const ui = await $.ui.mount({ ...PANE, surface })
    expect(await text(ui, /tokens kept out/)).toMatch(/\(9\d%\)$/)
    expect(await text(ui, /^Full output/)).toMatch(/2,000 lines/)
    expect(await text(ui, /^Claude read/)).toMatch(/ 4 lines/)
    expect(await text(ui, /^Before: full output/)).toBe('Before: full output, first 12 of 2,000 lines')
    expect(await text(ui, /^After: what Claude read/)).toBeDefined()
    expect(await text(ui, /failed: error lines/)).toBeDefined()
    await ui.unmount()
  }
})

test('commands ctx-filter does not wrap are not measured', async ($, on) => {
  const ran = engine(on, 'a\nb\n')
  await $.tool.call({ tool: 'Bash', command: 'ls -la' })
  expect(ran[0]).toBe('ls -la')

  const ui = await $.ui.mount({ ...PANE, surface: 'terminal' })
  expect((await ui.find({ type: 'Text' }))?.text).toBe('No filtered commands yet.')
  await ui.unmount()
})

test('small output counts as read in full, and Clear empties the pane', async ($, on) => {
  engine(on, '3 passed in 0.01s\n')
  await $.tool.call({ tool: 'Bash', command: 'pytest -q' })

  const ui = await $.ui.mount({ ...PANE, surface: 'terminal' })
  expect(await text(ui, /small output/)).toBeDefined()
  expect(await text(ui, /^Before:/)).toBeUndefined()
  await ui.press({ key: 'clear' })
  expect((await ui.find({ type: 'Text' }))?.text).toBe('No filtered commands yet.')
  await ui.unmount()
})

test('a command sent back already wrapped is still measured', async ($, on) => {
  const wrapped = rewrite('make test', { bin: '/p/ctx-filter' }) ?? ''
  const ran = engine(on, SUMMARY)
  await $.tool.call({ tool: 'Bash', command: wrapped })
  expect(ran[0]).toBe(wrapped)

  const ui = await $.ui.mount({ ...PANE, surface: 'terminal' })
  expect(await text(ui, /^Latest:/)).toBe('Latest: make test')
  expect(await text(ui, /^Full output/)).toMatch(/2,000 lines/)
  await ui.unmount()
})
