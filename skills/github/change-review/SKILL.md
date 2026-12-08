---
name: change-review
version: 2.0.0
description: Review a diff or pull request for bugs, regressions, and missing tests, and report verified findings by severity. Use when asked to review a PR, a branch, a diff, or staged changes before merge.
triggers:
  - "review this pr"
  - "review my diff"
  - "check my changes"
  - "review this change"
  - "pre-merge review"
allowed-tools: [Read, Grep, Glob, Bash]
---

# Change Review Skill

## When to invoke this skill

Use it when a specific change set exists (a pull request, a branch, or a local
diff) and someone wants to know whether it is safe to merge.

Do not use it for security-focused review. That is
`skills/security/appsec-review/SKILL.md`. Do not use it to judge a design
before code exists. That is `skills/architecture/service-design/SKILL.md`.

## Inputs

- the diff: `gh pr diff <n>`, `git diff <base>...HEAD`, or `git diff --cached`
- the pull request description, or the stated intent of the change
- the surrounding code for every changed function, not only the changed lines
- test results, if the change has run in CI

## Outputs

- a one-paragraph summary: what the change does and whether it is ready
- findings in severity order, each in the finding format below
- verification gaps: behaviour the change alters that nothing tests

## Rules

- Read the whole function around each hunk. Most review misses are in the
  unchanged lines the change now depends on.
- Report a finding only after confirming it against the code. Name the input
  or state that triggers it. A finding you cannot trigger is a question, so
  list it under questions.
- Use the severity scale below. Do not raise a nit's severity to make it heard.
- Skip formatting, naming, and style unless they hide a bug. A linter covers
  them.
- Check what the change removed as well as what it added: a deleted guard,
  catch, or test is a finding.
- Check every caller of a changed signature or return value. Use `Grep`.
- When no finding survives, say so plainly. An empty review is a valid result.

## Severity Scale

| Severity | Meaning | Blocks merge |
| --- | --- | --- |
| Blocker | Wrong result, crash, data loss, or a broken caller on a path users hit | Yes |
| Major | Bug on an edge path, missing test for changed behaviour, or a regression risk | Yes, unless the author accepts it in writing |
| Minor | Correct but fragile: unclear error handling, duplicated logic likely to drift | No |
| Nit | Optional improvement | No |

## Finding Format

```text
[Blocker] path/to/file.py:42: <the defect, one sentence>
  Trigger: <the input or state that produces it>
  Fix: <the smallest change that removes it>
```

## Example Workflow

1. Read the description and the diff stat to learn the scope.
2. Read each changed file in full around its hunks.
3. List candidate defects: logic, error handling, boundaries, concurrency,
   removed behaviour, broken callers.
4. Confirm each candidate against the code. Drop the ones you cannot trigger,
   or move them to questions.
5. Compare tests against the changed behaviour. Record the gaps.
6. Write the summary, the findings by severity, and the gaps.

## Acceptance Criteria

The review is complete when:

- every finding names a file, a line, and a trigger
- findings appear in severity order, blockers first
- no finding is a style preference
- untested changed behaviour is listed under verification gaps
- the summary states whether the change is ready to merge
