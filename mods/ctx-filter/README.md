# ctx-filter

A Claude Code mod that keeps noisy test output out of Claude's context.

When Claude runs your tests, the output can be thousands of lines. Every line
goes into Claude's context: it costs tokens, and the lines that matter get
buried. ctx-filter sits between the command and Claude. The full output is
saved to a log file; Claude reads a short summary with the error lines, and
opens the log when it needs more.

The command itself is unchanged: it runs in Claude's own shell, in the same
folder, with the same variables and the same exit code. Only what Claude reads
changes.

Requires Claude Code v2.1.287 or later.

## What Claude Sees

| The run | What Claude reads |
| --- | --- |
| Output of 60 lines or fewer | Everything, unchanged |
| Passed | One line (`command passed, exit 0, N lines`) and the last 5 lines |
| Failed | The error lines with 3 lines before and 2 after each, the first 3 lines, the last 20, and the log path |
| Failed the same way as the last run | Up to 400 lines, because the short summary probably missed the cause |

A failure summary starts like this:

```text
ctx-filter: exit 1. Showing 41 of 2318 lines: error lines with context, first 3, last 20.
If the cause is not clear below, read the full log: .claude/logs/ctx-filter/<run>.log
(or search it, e.g. grep -n -i -B 5 'error' "<log>")
---
```

## Which Commands It Filters

Test runners only, out of the box:

- `pytest` (plain, `uv run`, `poetry run`, `python -m`)
- `npm`, `pnpm`, `yarn`, `bun` `test`
- `jest`, `vitest`
- `cargo test`, `cargo nextest`
- `go test`
- `mvn` / `./mvnw` `test` or `verify`
- `gradle` / `./gradlew` `test` or `check`
- `rspec`, `dotnet test`
- `make test`, `make check`

A runner is matched anywhere in the command, so `cd api && pytest -x` is
filtered too.

It never touches:

- Watch modes and dev servers (`--watch`, `-w`, `npm run dev`, `--ui`)
- Commands that already pipe (`pytest | tail`) or redirect to a file
- Commands Claude runs in the background
- Anything else: `git`, `ls`, builds, linters, installs

Builds, type checks, dependency installs and linters are in
[`hooks/rewrite.js`](hooks/rewrite.js), commented out. Uncomment a group in
`NOISY` once you trust the summaries for the groups above it. Add a pattern to
`NEVER` for a command that must keep streaming its output.

## Install

The mod is listed in the `agent-forge` marketplace.

For every project you open (user scope):

```bash
claude plugin install ctx-filter --marketplace kannandreams/agent-forge
```

For one project, run from inside it:

```bash
claude plugin install ctx-filter --marketplace kannandreams/agent-forge --scope project
```

- `--scope project` writes the setting to the project's
  `.claude/settings.json`. Commit it to share the mod with the team.
- `--scope local` writes it to `.claude/settings.local.json` instead: just
  you, in this project, not committed.

At the prompt of a Claude Code session,
`/plugin install ctx-filter --marketplace kannandreams/agent-forge` does the
same and asks for the scope.

To try it for one session without installing anything:

```bash
claude --plugin-dir /path/to/agent-forge/mods/ctx-filter
```

### Set Up the Project

1. Add the log folder to `.gitignore`:

   ```text
   .claude/logs/
   ```

2. Paste [`CLAUDE-snippet.md`](CLAUDE-snippet.md) into the project's
   `CLAUDE.md`, so Claude knows to open the full log when the summary is not
   enough.

## Turn It Off

| You want to | Do this |
| --- | --- |
| Full output for one command | Start it with `CTX_RAW=1`, e.g. `CTX_RAW=1 uv run pytest` |
| Full output for everything, logs still kept | Set `CTX_FILTER_OFF=1` in the environment |
| Switch it off in a project, keep it installed | `claude plugin disable ctx-filter@agent-forge --scope project`, or toggle it in `/plugin` |
| Switch it back on | `claude plugin enable ctx-filter@agent-forge --scope project` |
| Remove it | `claude plugin uninstall ctx-filter@agent-forge --scope project` |

Use the scope you installed with: `user`, `project` or `local`.

## Tune It

Settings are environment variables:

| Variable | Default | Meaning |
| --- | --- | --- |
| `CTX_FILTER_SMALL` | `60` | Output at or below this many lines is shown in full |
| `CTX_FILTER_MAX` | `80` | Most lines shown from the error scan |
| `CTX_FILTER_TAIL` | `20` | Last lines always shown on a failure |
| `CTX_FILTER_REPEAT_MAX` | `400` | Most lines shown when the same failure repeats |
| `CTX_FILTER_KEEP_DAYS` | `7` | Logs older than this are deleted |
| `CTX_FILTER_OFF` | unset | `1` shows full output; the log is still written |
| `CTX_FILTER_LOG_DIR` | `<repo>/.claude/logs/ctx-filter` | Where logs go |

Extra error words for one repository go in `.claude/ctx-filter.patterns`, one
extended regex per line; lines starting with `#` are ignored. They are added to
the built-in words (`fail`, `error`, `exception`, `traceback`, `panic`, and the
others in [`bin/ctx-filter`](bin/ctx-filter)).

## See What It Saved

Run from the repository:

```bash
bash /path/to/agent-forge/mods/ctx-filter/bin/ctx-filter --stats
```

It prints the number of runs, how many output lines there were, how many
Claude was shown, and the share kept out of its context.

## How It Works

1. [`hooks/register.js`](hooks/register.js) hooks every Bash call Claude makes.
2. [`hooks/rewrite.js`](hooks/rewrite.js) decides whether the command is a
   noisy one. If it is not, the call runs untouched.
3. If it is, the command is rewritten so its output goes to a new log file,
   and [`bin/ctx-filter`](bin/ctx-filter) prints the summary and exits with the
   command's own exit code.
4. If the log file cannot be created, the original command runs unfiltered.
   If the hook itself fails, Claude Code skips it and the command runs
   unfiltered too.

## Limitations

- A command that only mentions a runner (`echo run pytest later`) is wrapped
  as well. It is harmless: short output is shown in full.
- Interactive commands that wait for input are not detected unless they match
  `NEVER`. Add them there.
- Error lines are found by keywords. A runner with unusual wording may need
  patterns in `.claude/ctx-filter.patterns`.

## Develop

```bash
node mods/ctx-filter/dev/rewrite.test.mjs   # tests for the command rules
claude plugin validate mods/ctx-filter      # mod checks
```

Run both from the `agent-forge` root.
