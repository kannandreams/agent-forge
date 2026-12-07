import { expect, test } from 'claude-code/testing'
import type { On } from 'claude-code'

const PANE = {
  plugin: 'task-pane',
  component: 'Pane',
  requestId: 'task-pane',
  props: {
    title: 'Tasks',
    isFocused: false,
    bodyColumns: 40,
    placement: 'dock',
    scroll: { offset: 0, bodyRows: 20 },
    view: {},
  },
} as const

// Stands in for the engine: answers the task tools as core would.
function engine(on: On) {
  let next = 0
  on('ui.open', () => ({ value: { isPlaced: true } }))
  on('tool.call', (_, e) => {
    const input = e as unknown as Record<string, unknown>
    if (input.tool === 'TaskCreate') {
      next += 1
      return { result: { task: { id: String(next), subject: input.subject } } }
    }
    if (input.tool === 'TaskUpdate') {
      return { result: { success: true, taskId: input.taskId, updatedFields: ['status'] } }
    }
    return { result: {} }
  })
}

test('tasks appear and tick off as they complete, on every surface', async ($, on) => {
  engine(on)

  await $.tool.call({ tool: 'TaskCreate', subject: 'Write parser', description: 'x' })
  await $.tool.call({
    tool: 'TaskCreate',
    subject: 'Add tests',
    description: 'y',
    activeForm: 'Adding tests',
  })
  await $.tool.call({ tool: 'TaskUpdate', taskId: '1', status: 'completed' })
  await $.tool.call({ tool: 'TaskUpdate', taskId: '2', status: 'in_progress' })

  for (const surface of ['terminal', 'desktop', 'vscode', 'mobile'] as const) {
    const ui = await $.ui.mount({ ...PANE, surface })
    expect((await ui.find({ type: 'Text', text: /done$/ }))?.text).toBe('1/2 done')
    expect((await ui.find({ type: 'Text', text: /Write parser/ }))?.text).toMatch(/✔/)
    expect((await ui.find({ type: 'Text', text: /Adding tests/ }))?.text).toBe('◐ Adding tests')
    await ui.unmount()
  }
})

test('a deleted task leaves the list; all done says so', async ($, on) => {
  engine(on)

  await $.tool.call({ tool: 'TaskCreate', subject: 'Keep', description: 'x' })
  await $.tool.call({ tool: 'TaskCreate', subject: 'Drop', description: 'y' })
  await $.tool.call({ tool: 'TaskUpdate', taskId: '2', status: 'deleted' })
  await $.tool.call({ tool: 'TaskUpdate', taskId: '1', status: 'completed' })

  const ui = await $.ui.mount({ ...PANE, surface: 'terminal' })
  expect(await ui.find({ type: 'Text', text: /Drop/ })).toBeUndefined()
  expect((await ui.find({ type: 'Text', text: /done$/ }))?.text).toBe('1/1 done')
  expect(await ui.find({ type: 'Text', text: /All tasks complete/ })).toBeDefined()
  await ui.unmount()
})

test('TodoWrite replaces the whole list', async ($, on) => {
  engine(on)

  await $.tool.call({
    tool: 'TodoWrite',
    todos: [
      { content: 'One', status: 'completed', activeForm: 'Doing one' },
      { content: 'Two', status: 'pending', activeForm: 'Doing two' },
    ],
  })

  const ui = await $.ui.mount({ ...PANE, surface: 'desktop' })
  expect((await ui.find({ type: 'Text', text: /done$/ }))?.text).toBe('1/2 done')
  expect((await ui.find({ type: 'Text', text: /Two/ }))?.text).toBe('○ Two')
  await ui.unmount()
})

test('an empty list says so', async $ => {
  const ui = await $.ui.mount({ ...PANE, surface: 'terminal' })
  expect((await ui.find({ type: 'Text' }))?.text).toBe('No tasks yet.')
  await ui.unmount()
})
