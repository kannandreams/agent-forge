# task-pane

A Claude Code mod that opens a pane beside the chat showing the agent's task
list, and ticks items off as the agent completes them.

- Follows the task tools (`TaskCreate`, `TaskUpdate`, `TaskList`) and the older
  `TodoWrite` tool, so it works with any project and any Claude Code setup.
- Shows progress (`3/7 done` and a bar), the task in progress with its
  "active" wording, and completed tasks struck through with a tick.
- Opens by itself when the agent creates its first task; `/task-pane` opens it
  any time. The list is kept with the conversation, so a resumed session
  shows it again.

Nothing is project-specific: it reads only the agent's own tool calls.

## Install

At the prompt of a Claude Code session:

```text
/plugin install task-pane --marketplace kannandreams/agent-forge
```

From a shell:

```bash
claude plugin install task-pane --marketplace kannandreams/agent-forge
```

Open the pane with `/task-pane`.

## Develop

```bash
claude plugin validate mods/task-pane
claude plugin test mods/task-pane
claude --plugin-dir mods/task-pane
```
