# Changelog

## Unreleased

### Added

- ctx-filter 0.2.0: a `/ctx-filter` savings pane comparing each filtered run's
  full output with what Claude read, in lines and estimated tokens, with the
  first lines of each and a session total in the status line. Includes a demo
  test suite in `mods/ctx-filter/dev/demo/` and engine tests for the pane.
- ctx-filter skipped any command containing the text `ctx-filter`, so a test
  run under a path such as `mods/ctx-filter/` was never filtered. It now skips
  only commands it has already wrapped.
- ctx-filter's repeat rule showed the first and last 200 lines when a failure
  repeated, which hid a failure in the middle of the output. It now shows the
  error lines with 25 lines before and 15 after, up to 400 lines.
- `postmortem` skill, which `incident-response` hands off to, and a step for it
  in `incident_response_workflow`.
- `architecture-decision-record` skill and `templates/adr_template.md`.
- `agents` domain: `agent-handoff`, `llm-eval-design`, and `mcp-tool-design`.
- A `cases.md` of replay cases beside every skill: three prompts that should
  load it and one that belongs to its nearest neighbour.
  `check_skill_schema.sh` now requires one.
- `skill-authoring` skill and `templates/skill_template.md` for writing skills
  that trigger on their `description` and encode non-obvious rules.
- `commit-conventions` skill, promoted from the commit type notes in
  `TODO.md`. It matches the types `hooks/commit-msg` enforces.
- GitHub Actions workflow running `tools/quality/check_all.sh` and the
  ctx-filter tests on every pull request, and a `just check-mods` recipe.
- `just-command-orchestration` skill for centralizing project command wrappers
  and execution orchestration in a `Justfile`.
- `cloudflare-pages-web-analytics-status` skill for interpreting Cloudflare
  Pages and Web Analytics status output, including guidance on when MCP is
  useful versus unnecessary.
- `Justfile`, local Git hook samples, hook installation docs, and lightweight
  quality checks for skill schema, capability index drift, Markdown, and shell
  scripts.
- `reference-voice` skill for writing documentation, release notes and UI copy
  in reference voice, with the six tells of essay voice and three checks to run
  before committing prose.
- `pull-request-lifecycle` skill for taking a change from working tree to
  merged pull request, covering explicit file staging, author attribution, and
  waiting on the checks a pull request itself introduces.
- Tuff installation and update guidance for consuming individual skills while
  preserving Git-based access to the complete capability library.

### Changed

- **Breaking:** `code-review` is now `change-review` and `security-review` is
  now `appsec-review`. Claude Code ships built-in commands with the old names,
  and an installed skill and a built-in with one name shadow each other.
  Consumers installed through Tuff remove the old name and add the new one.
- Every skill `description` now states what the skill does and when to use it.
  Agents choose a skill from `name` and `description` alone, so phrasings kept
  only in `triggers` did not load it. Minor versions bumped.
- `change-review`, `test-strategy`, and `incident-response` rewritten (2.0.0)
  with a severity scale and finding format, a risk-to-layer table, and SEV
  levels with a status update format and a rollback-first rule.
- `allowed-tools` now matches each workflow: `debugging` can edit, and
  `release-management`, `change-review`, `appsec-review`, `issue-breakdown`,
  and `ci-cd-pipeline` can run commands.
- Repository prose has no em dashes, as `reference-voice` requires, and
  `check_markdown_quality.sh` now fails on one.
- `check_skill_schema.sh` now fails when a skill's `name` differs from its
  directory, or an unquoted `description` contains `: `, which is invalid YAML.
- `release_workflow` now stops for an explicit go-ahead before releasing, as
  `release-management` requires, and lists its expected result.
- `examples/README.md` lists every example.

- `release-management` now separates authorization to merge from authorization
  to release, and requires an explicit go-ahead before tagging or publishing.
- `uv-project-setup` now rules out bare `pip` for every Python step, locally and
  in CI, and points at `uv run --with` for one-off scripts.
- The README now states the repository's capability-library purpose directly,
  links every skill, and documents Tuff and direct-reference consumption paths.

### Removed

- The repository-specific Node/npm `agent-forge` CLI, its package metadata,
  fixtures, documentation, and Node-only quality check. Tuff now provides the
  supported skill installation and update lifecycle.

### Fixed

- `tools/project/scaffold.sh` put pytest in an optional extra that `uv sync`
  does not install, so the printed `uv run pytest` step failed. It now uses a
  `dev` dependency group and writes the chosen license into `pyproject.toml`.
- `tools/release/changelog.sh` dropped `test`, `ci`, `perf`, `style`, and
  `build` commits, classified commits by body lines, omitted the root commit
  when no tag existed, and titled unreleased changes with the previous tag.
- `tools/quality/check_shell.sh` failed whenever `shellcheck` was installed,
  which blocked the pre-commit hook.
- The task-pane README named a `/tasks` command; the command is `/task-pane`.

## 1.0.0 (2026-06-30)

### Added

- 15 production-grade skills across 9 domains (architecture, ci-cd, debugging,
  github, incident, python, release, security, testing) with YAML frontmatter,
  triggers, and `allowed-tools`.
- 3 lifecycle skills: `ci-cd-pipeline`, `security-review`, `debugging`.
- `npx skills add` compatibility: all skills structured as
  `skills/<domain>/<name>/SKILL.md` directories.
- `version` and `triggers` frontmatter fields on all skills.
- `## When to invoke this skill` section with anti-trigger guidance on all
  skills.
- `allowed-tools` declarations on all skills.
- 4 underdefined skills completed with Example Workflow and Acceptance
  Criteria: `service-design`, `issue-breakdown`, `packaging-standards`,
  `uv-project-setup`.
- 2 new workflows: `architecture-design`, `python-bootstrap`.
- 2 new tools: `tools/release/changelog.sh`, `tools/project/scaffold.sh`.
- 2 new examples: `full-cycle.md`, `python-bootstrap.md`.
- 5 existing workflows: `backlog_creation_workflow`, `code_review_workflow`,
  `milestone_execution`, `release_workflow`, `incident_response_workflow`.
- 2 templates: `architecture_template`, `milestone_template`.
- 3 tools: `backlog_to_project.sh`, `changelog.sh`, `scaffold.sh`.

### Changed

- Restructured skills from flat `skills/<domain>/<name>.md` to
  `skills/<domain>/<name>/SKILL.md` with YAML frontmatter.
- Updated all docs, examples, and cross-references to new `SKILL.md` paths.
- Folded `## Purpose` into `## When to invoke this skill` on all skills.

### Removed

- 12 old flat skill `.md` files (replaced by directory-structured `SKILL.md`).
