# agent-forge

`agent-forge` keeps reusable skills and other agent capabilities in one
repository. Projects can reference the files directly or install selected
skills with [Tuff](https://tuffcli.dev/).

The repository contains shared guidance and execution helpers. Project-specific
decisions, paths, and state stay in the project that uses them.

## Skills

Each skill is a standalone capability with its own inputs, outputs, rules, and
acceptance criteria. A `cases.md` beside each skill holds prompts to replay to
check that it loads at the right time and changes what the agent does.

### Agents

- [agent-handoff](skills/agents/agent-handoff/SKILL.md): brief a subagent,
  another agent, or a later session so it can continue without the original
  context.
- [llm-eval-design](skills/agents/llm-eval-design/SKILL.md): design an
  evaluation that shows whether a prompt, model, or skill change helped.
- [mcp-tool-design](skills/agents/mcp-tool-design/SKILL.md): design MCP or
  agent tools that a model chooses and calls correctly.

### Architecture

- [architecture-decision-record](skills/architecture/architecture-decision-record/SKILL.md):
  record one costly-to-reverse decision with its options and consequences.

- [artifact-driven-integration](skills/architecture/artifact-driven-integration/SKILL.md):
  integrate through stable artifacts instead of internal runtime behavior.
- [cli-first-tool-design](skills/architecture/cli-first-tool-design/SKILL.md):
  prove a tool's core workflow through a command-line interface.
- [service-design](skills/architecture/service-design/SKILL.md): define service
  responsibilities, boundaries, interfaces, data flow, and operations.

### CI/CD

- [ci-cd-pipeline](skills/ci-cd/ci-cd-pipeline/SKILL.md): design a pipeline that
  builds, tests, and deploys software.

### Cloudflare

- [cloudflare-pages-web-analytics-status](skills/cloudflare/cloudflare-pages-web-analytics-status/SKILL.md):
  interpret Pages and Web Analytics deployment status.

### Debugging

- [debugging](skills/debugging/debugging/SKILL.md): diagnose issues in
  development, staging, and production.

### GitHub

- [backlog-creation](skills/github/backlog-creation/SKILL.md): turn a goal or
  feature idea into an actionable backlog.
- [change-review](skills/github/change-review/SKILL.md): review a change for
  correctness, clarity, maintainability, and risk.
- [commit-conventions](skills/github/commit-conventions/SKILL.md): write a
  Conventional Commit message whose type matches the change.
- [issue-breakdown](skills/github/issue-breakdown/SKILL.md): split an issue into
  tasks with dependencies and implementation notes.
- [project-milestone](skills/github/project-milestone/SKILL.md): structure a
  milestone into executable work items.
- [pull-request-lifecycle](skills/github/pull-request-lifecycle/SKILL.md): take
  a working-tree change through pull request and merge.

### Incident Management

- [incident-response](skills/incident/incident-response/SKILL.md): handle a
  production incident from detection through follow-up.
- [postmortem](skills/incident/postmortem/SKILL.md): write a blameless review
  of a resolved incident with owned action items.

### Meta

- [skill-authoring](skills/meta/skill-authoring/SKILL.md): write or revise a
  skill so it loads at the right time and changes what the agent does. Start
  from the [skill template](templates/skill_template.md).

### Python

- [packaging-standards](skills/python/packaging-standards/SKILL.md): define a
  consistent Python packaging baseline.
- [uv-project-setup](skills/python/uv-project-setup/SKILL.md): set up a
  reproducible Python project with uv.

### Release

- [release-management](skills/release/release-management/SKILL.md): plan and
  coordinate a software release.

### Security

- [appsec-review](skills/security/appsec-review/SKILL.md): review code,
  configuration, and infrastructure for security risks.

### Testing

- [test-strategy](skills/testing/test-strategy/SKILL.md): define a practical
  testing approach for a codebase or change.

### Tooling

- [just-command-orchestration](skills/tooling/just-command-orchestration/SKILL.md):
  centralize project commands in a maintainable Justfile.

### Writing

- [reference-voice](skills/writing/reference-voice/SKILL.md): write concise
  documentation, release notes, and UI copy.

The [capabilities index](docs/capabilities_index.md) groups skills with the
workflows, templates, and tools that support them.

## Claude Code Mods

Mods change Claude Code's own interface. This repository is a Claude Code
plugin marketplace for them.

- [task-pane](mods/task-pane/README.md): a pane beside the chat that shows the
  agent's task list and ticks items off as they complete.
- [ctx-filter](mods/ctx-filter/README.md): keeps noisy test output out of
  Claude's context. Claude reads a short summary with the error lines; the full
  output is saved to a log it can open.

Install a mod at the prompt of a Claude Code session, replacing `task-pane`
with the mod's name:

```text
/plugin install task-pane --marketplace kannandreams/agent-forge
```

Or from a shell:

```bash
claude plugin install task-pane --marketplace kannandreams/agent-forge
```

Add `--scope project` to install a mod for one project only. Each mod's README
covers its setup and how to turn it off.

## Other Capabilities

- [Workflows](workflows/) compose skills into repeatable sequences.
- [Templates](templates/) standardize common outputs.
- [Examples](examples/) show the capabilities in use.
- [Hooks](hooks/) provide repository automation samples.
- [Tools](tools/) execute focused actions and quality checks.
- [Documentation](docs/) covers the architecture and consumption models.

## Install A Skill With Tuff

Install the `tuff` command, then initialize Tuff once in the consuming
repository:

```bash
tuff init
```

Install a skill by its name:

```bash
tuff add skill https://github.com/kannandreams/agent-forge change-review \
  --agent open-agents
```

Replace `change-review` with any name from the skill index. The `open-agents`
adapter writes to `.agents/skills/`. Tuff also provides harness-specific
adapters.

Commit the emitted capability files and `tuff.lock`. Tuff uses the lockfile to
track the source revision, local drift, and upstream updates.

Review and apply an update with:

```bash
tuff outdated
tuff diff change-review --upstream
tuff update change-review --check
tuff update change-review
tuff check
```

## Reference The Library Directly

Clone, mount, or vendor the repository when a project needs workflows,
templates, examples, hooks, tools, or several skills as reference material.
Point the project's `AGENTS.md` at the specific files it should use.

See [Consuming Agent Forge](docs/consuming_agent_forge.md) for sibling checkout,
submodule, subtree, and vendored layouts.

## Repository Model

- Skills describe reusable capabilities.
- Workflows sequence skills.
- Tools execute actions.
- Templates standardize outputs.
- Examples demonstrate usage.

Content stays Markdown-first, modular, and independent of a specific model or
agent runtime. New capabilities should extend the smallest relevant layer and
link to shared material instead of duplicating it.
