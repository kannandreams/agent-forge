---
name: commit-conventions
version: 1.0.0
description: Write a Conventional Commit message whose type matches what the change does, so changelogs and release notes classify it correctly. Use when writing, splitting, or reviewing a commit message.
triggers:
  - "write a commit message"
  - "commit message"
  - "which commit type"
  - "conventional commit"
  - "split this commit"
allowed-tools: [Read, Bash]
---

# Commit Conventions Skill

## When to invoke this skill

Use it when a commit message is being written or reviewed, or when one change
holds work of several types and may need splitting.

Do not use it for branching, pushing, or merging. That is
`skills/github/pull-request-lifecycle/SKILL.md`.

## Inputs

- the staged diff (`git diff --cached`)
- the reason the change exists
- the repository's recent history (`git log --oneline -20`), for scope names

## Outputs

- a subject line in the form `type(scope): summary`
- a body stating why the change exists, when the subject does not
- a `BREAKING CHANGE:` footer, or `!` after the type, when callers must change

## Rules

- Pick the type from what the diff does, using the table below. The type
  decides the changelog section: `tools/release/changelog.sh` reads it.
- Write the summary in the imperative, lower case, with no full stop, under 72
  characters: `fix(changelog): include the root commit`.
- Use a scope only when the repository already uses scopes. Take it from
  `git log`, do not invent one.
- The body says why. The diff already says what.
- One commit, one type. If the diff holds a feature and an unrelated refactor,
  split it with `git add -p` before committing.
- Mark a breaking change with `!` and a `BREAKING CHANGE:` footer naming what
  callers must do.
- Follow the repository's attribution rules. See
  `skills/github/pull-request-lifecycle/SKILL.md`.

## Commit Types

| Type | Use When |
| --- | --- |
| `feat` | User-visible behavior or production code capability changes. |
| `fix` | A bug is corrected; a failing reproduction would pass after the change. |
| `refactor` | Production code changes without intended behavior change. |
| `perf` | Production code changes improve a measured performance characteristic. |
| `style` | Formatting or whitespace changes only. |
| `docs` | Markdown or comments change without runtime behavior changes. |
| `test` | Test files or fixtures change. |
| `ci` | CI configuration or workflow behavior changes. |
| `build` | Build configuration, packaging, or dependency resolution changes. |
| `chore` | Maintenance that does not fit another type and does not affect source, tests, docs, CI, or build behavior. |
| `revert` | A previous commit is intentionally reverted. |

In a capability library such as this one, a new or changed skill is `feat`:
the skill is the product. A typo fix in a skill is `docs`.

## Example Workflow

1. Read `git diff --cached` and `git log --oneline -20`.
2. Check that the staged change has one type. Split it if not.
3. Choose the type from the table.
4. Write the subject, then a body if the reason is not obvious from it.
5. Add a breaking-change footer if callers must change.

## Acceptance Criteria

The message is acceptable when it:

- passes `hooks/commit-msg`
- has a type that matches the table for every file in the commit
- has a subject under 72 characters in the imperative
- states the reason in the body when the subject does not carry it
- marks every breaking change
