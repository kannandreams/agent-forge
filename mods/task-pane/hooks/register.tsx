import { atom, read, update } from 'claude-code'
import type { EngineInterface, Register } from 'claude-code'

import type { TaskItem, TaskStatus } from '../types'

const PANE = 'task-pane'
const TITLE = 'Tasks'
const COMMAND = 'task-pane'

// Every write spells lasts: 'transcript', keeping the list with the
// conversation so a resumed session shows it again.
// Bump the tag when TaskItem changes: it declines what an older version stored.
const tasks = atom({ plugin: 'task-pane', key: 'tasks' } as const, [], {
  shape: 'tasks-1',
})

type Loose = Record<string, unknown>

function isObject(v: unknown): v is Loose {
  return typeof v === 'object' && v !== null
}

function str(v: unknown): string | undefined {
  return typeof v === 'string' ? v : undefined
}

function asStatus(v: unknown): TaskStatus | undefined {
  return v === 'pending' || v === 'in_progress' || v === 'completed' ? v : undefined
}

/** The tool's own record when the call ran without error, else undefined. */
function okResult(ran: unknown): Loose | undefined {
  if (!isObject(ran) || ran.deny !== undefined || ran.isError) return undefined
  return isObject(ran.result) ? ran.result : undefined
}

function openPane($: EngineInterface) {
  return $.ui.open({ id: PANE, title: TITLE })
}

async function onCreate($: EngineInterface, input: Loose, ran: unknown) {
  const task = okResult(ran)?.task
  if (!isObject(task)) return
  const id = str(task.id)
  if (id === undefined) return

  const item: TaskItem = {
    id,
    subject: str(task.subject) ?? str(input.subject) ?? 'Untitled task',
    activeForm: str(input.activeForm),
    status: 'pending',
  }
  const list = await update($, tasks, all => [...all.filter(t => t.id !== id), item], { lasts: 'transcript' })
  if (list.length === 1) void openPane($)
}

async function onUpdate($: EngineInterface, input: Loose, ran: unknown) {
  const result = okResult(ran)
  if (result === undefined || result.success === false) return
  const id = str(input.taskId)
  if (id === undefined) return

  if (input.status === 'deleted') {
    await update($, tasks, all => all.filter(t => t.id !== id), { lasts: 'transcript' })
    return
  }
  await update(
    $,
    tasks,
    all =>
      all.map(t =>
        t.id !== id
          ? t
          : {
              ...t,
              subject: str(input.subject) ?? t.subject,
              activeForm: str(input.activeForm) ?? t.activeForm,
              status: asStatus(input.status) ?? t.status,
            },
      ),
    { lasts: 'transcript' },
  )
}

// TaskList returns the whole list: resync from it (fills any gap).
async function onList($: EngineInterface, ran: unknown) {
  const listed = okResult(ran)?.tasks
  if (!Array.isArray(listed)) return

  await update(
    $,
    tasks,
    all =>
      listed.filter(isObject).flatMap(t => {
        const id = str(t.id)
        if (id === undefined) return []
        const old = all.find(o => o.id === id)
        return [
          {
            id,
            subject: str(t.subject) ?? old?.subject ?? 'Untitled task',
            activeForm: old?.activeForm,
            status: asStatus(t.status) ?? old?.status ?? 'pending',
          },
        ]
      }),
    { lasts: 'transcript' },
  )
}

// The older todo tool sends the whole list each time.
async function onTodoWrite($: EngineInterface, input: Loose, ran: unknown) {
  if (okResult(ran) === undefined) return
  const todos = input.todos
  if (!Array.isArray(todos)) return

  const list = await update(
    $,
    tasks,
    () =>
      todos.filter(isObject).map((t, i) => ({
        id: `todo-${i + 1}`,
        subject: str(t.content) ?? 'Untitled task',
        activeForm: str(t.activeForm),
        status: asStatus(t.status) ?? 'pending',
      })),
    { lasts: 'transcript' },
  )
  if (list.length > 0) void openPane($)
}

export const register: Register = on => {
  on('session.start', async ($, e, next) => {
    await $.command.register({
      name: COMMAND,
      description: "Show the agent's task list in a pane",
    })
    const ran = await next(e)
    if ((await read($, tasks)).length > 0) void openPane($)

    return ran
  })

  on('command.run', { command: COMMAND }, async $ => {
    await openPane($)

    return { text: 'Task pane opened.' }
  })

  // Each tool hook lets the call run untouched, then records what it did.
  // A failure to record never reaches the tool call.
  on('tool.call', { tool: 'TaskCreate' }, async ($, e, next) => {
    const ran = await next(e)
    await onCreate($, e as unknown as Loose, ran).catch(() => undefined)
    return ran
  })

  on('tool.call', { tool: 'TaskUpdate' }, async ($, e, next) => {
    const ran = await next(e)
    await onUpdate($, e as unknown as Loose, ran).catch(() => undefined)
    return ran
  })

  on('tool.call', { tool: 'TaskList' }, async ($, e, next) => {
    const ran = await next(e)
    await onList($, ran).catch(() => undefined)
    return ran
  })

  on('tool.call', { tool: 'TodoWrite' }, async ($, e, next) => {
    const ran = await next(e)
    await onTodoWrite($, e as unknown as Loose, ran).catch(() => undefined)
    return ran
  })

  on('ui.render', { component: 'Pane', requestId: PANE }, async ($, e) => {
    const { Box, Text } = $.ui.resolve(e)
    const list = await read($, tasks)

    if (list.length === 0) {
      return (
        <Box flexDirection="column">
          <Text dimColor>No tasks yet.</Text>
          <Text dimColor>They appear here as the agent plans its work.</Text>
        </Box>
      )
    }

    const done = list.filter(t => t.status === 'completed').length
    const allDone = done === list.length
    const barWidth = Math.max(5, Math.min(24, (e.props?.bodyColumns ?? 40) - 2))
    const filled = Math.round((done / list.length) * barWidth)

    return (
      <Box flexDirection="column">
        <Text bold>
          {done}/{list.length} done
        </Text>
        <Text color={allDone ? 'green' : undefined} dimColor={!allDone}>
          {'█'.repeat(filled) + '░'.repeat(barWidth - filled)}
        </Text>
        <Text> </Text>
        {list.map(t =>
          t.status === 'completed' ? (
            <Text color="green">
              {'✔ '}
              <Text strikethrough dimColor>
                {t.subject}
              </Text>
            </Text>
          ) : t.status === 'in_progress' ? (
            <Text color="yellow" bold>
              {'◐ '}
              {t.activeForm ?? t.subject}
            </Text>
          ) : (
            <Text>
              {'○ '}
              {t.subject}
            </Text>
          ),
        )}
        {allDone && <Text color="green">{'\n'}All tasks complete.</Text>}
      </Box>
    )
  })
}
