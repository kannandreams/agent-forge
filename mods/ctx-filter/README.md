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
| Failed the same way as the last run | The error lines with 25 lines before and 15 after, up to 400 lines, because the short summary probably missed the cause. With no error lines, the first and last 200 |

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

### Use It Without the Marketplace

The mod is a self-contained folder, `mods/ctx-filter/`. Copy the whole folder
into a skills folder and Claude Code loads it, with no install command and no
settings.

1. Get the folder, from the repository ZIP on GitHub or with git:

   ```bash
   git clone --depth 1 https://github.com/kannandreams/agent-forge /tmp/agent-forge
   ```

2. Copy it to a skills folder. The folder name must be `ctx-filter`.

   | For | Copy to |
   | --- | --- |
   | Every project | `~/.claude/skills/ctx-filter/` |
   | One project, shared through git | `<project>/.claude/skills/ctx-filter/` |

   ```bash
   cp -R /tmp/agent-forge/mods/ctx-filter ~/.claude/skills/ctx-filter
   ```

   A project's folder loads once the workspace is trusted, from the trust
   dialog Claude Code shows when the project is first opened.

3. Start Claude Code, or run `/reload-plugins` in an open session.
   `claude plugin list` shows `ctx-filter@skills-dir` as loaded.

Turn it off with `claude plugin disable ctx-filter@skills-dir` or in `/plugin`,
and back on with `claude plugin enable ctx-filter@skills-dir`. Delete the folder
to remove it.

A copied folder does not update itself: copy it again for a newer version. The
mod needs `bash`, `awk`, and `grep`; `git` is used to find the repository root
when present.

To try it for one session without copying it anywhere, use
`claude --plugin-dir /path/to/ctx-filter`. To load it from a fixed path in every
session, name the folder in `CLAUDE_CODE_PLUGIN_DIRS` in the `env` block of
`~/.claude/settings.json`, separating several folders with `:` (`;` on
Windows).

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

### In Claude Code

`/ctx-filter` opens a pane beside the chat. It opens by itself after the first
filtered command of a session. For each run it shows:

- the tokens kept out of Claude's context, for the session and for that run
- the full output's lines and tokens against what Claude read, as two bars
- the first lines of each: the full output, then what Claude read
- a history of recent runs, with lines before and after

The status line keeps the session total. **Clear** resets the pane.

Token counts are estimates: characters divided by four. "Full output" is
everything the command printed. Claude Code shortens very long Bash output on
its own, so for a run of many thousands of lines the saving against Claude
Code with no mod is smaller than the pane shows. For a run of a few hundred
lines the two agree.

### Demo

[`dev/demo/Makefile`](dev/demo/Makefile) is a fake test suite with long output.
In a session with the mod loaded, ask Claude to run:

```bash
cd mods/ctx-filter/dev/demo && make test           # 2,000 lines, one failure
cd mods/ctx-filter/dev/demo && make test FAIL=0    # 2,000 lines, all passing
cd mods/ctx-filter/dev/demo && CTX_RAW=1 make test # unfiltered, for contrast
```

The first run opens the pane: about 2,000 lines of output become about 25
that Claude reads, with the failing assertion among them.

### From a shell

Run from the repository:

```bash
bash /path/to/agent-forge/mods/ctx-filter/bin/ctx-filter --stats
```

It prints the number of runs, how many output lines there were, how many
Claude was shown, and the share kept out of its context.

## How It Works

1. [`hooks/register.tsx`](hooks/register.tsx) hooks every Bash call Claude makes.
2. [`hooks/rewrite.js`](hooks/rewrite.js) decides whether the command is a
   noisy one. If it is not, the call runs untouched.
3. If it is, the command is rewritten so its output goes to a new log file,
   and [`bin/ctx-filter`](bin/ctx-filter) prints the summary and exits with the
   command's own exit code.
4. After the command, the hook measures the log against the summary for the
   savings pane, using [`hooks/measure.js`](hooks/measure.js). A failure there
   leaves the command's result unchanged.
5. If the log file cannot be created, the original command runs unfiltered.
   If the hook itself fails, Claude Code skips it and the command runs
   unfiltered too.

## Limitations

- In auto mode, the permission check reviews a command before the mod rewrites
  it, so it asks Claude to send the rewritten command again. The second call
  runs and is measured as usual; each filtered command takes two tool calls.
- A command that only mentions a runner (`echo run pytest later`) is wrapped
  as well. It is harmless: short output is shown in full.
- Interactive commands that wait for input are not detected unless they match
  `NEVER`. Add them there.
- Error lines are found by keywords. A runner with unusual wording may need
  patterns in `.claude/ctx-filter.patterns`.

## Develop

```bash
node mods/ctx-filter/dev/rewrite.test.mjs   # tests for the command rules
node mods/ctx-filter/dev/measure.test.mjs   # tests for reading summaries
claude plugin validate mods/ctx-filter      # mod checks
claude plugin test mods/ctx-filter          # pane tests against the engine
claude --plugin-dir mods/ctx-filter         # a session with this copy loaded
```

Run both from the `agent-forge` root.
