---
name: skill-authoring
version: 1.0.0
description: Write or revise an agent skill so it loads at the right time and changes what the agent does. Use when adding a SKILL.md, reviewing one, or a skill is not triggering or not being followed.
triggers:
  - "write a skill"
  - "add a skill"
  - "review this skill"
  - "improve this skill"
  - "skill is not triggering"
allowed-tools: [Read, Write, Edit, Grep, Glob]
---

# Skill Authoring Skill

## When to invoke this skill

Use it when a repeatable capability is being written down as a `SKILL.md`, or
when an existing skill loads at the wrong time, fails to load, or is loaded and
ignored.

Do not use it for workflows, which sequence several skills. Those live in
`workflows/` and follow the shape of the files already there.

## Inputs

- the capability, and two or three real situations where it was needed
- the mistakes an agent made in those situations without the skill
- the neighbouring skills, to draw the boundary against
- [`templates/skill_template.md`](../../../templates/skill_template.md)

## Outputs

- a `SKILL.md` at `skills/<domain>/<name>/SKILL.md`
- a `description` that states what the skill does and when to use it
- a boundary naming the closest neighbouring skill
- index entries in `README.md` and `docs/capabilities_index.md`
- a `cases.md` of replay cases beside the `SKILL.md`
- a `CHANGELOG.md` entry under `Unreleased`

## Rules

- Write down what the agent would get wrong, not what it already knows. "Keep
  items small" changes nothing. "Stage files by name, never `git add -A`"
  changes behaviour.
- Put every trigger phrasing in `description`. Agents decide whether to load a
  skill from `name` and `description` alone; the body is read only after.
- Start `description` with the action, then "Use when". Keep it under 1024
  characters.
- Name the nearest neighbour in `When to invoke this skill` and say which one
  to use instead. Overlapping skills both load or neither does.
- Give a rule its reason when the reason is not obvious. An agent follows a
  rule it understands into cases the rule did not list.
- Prefer a concrete command, table, or output format over a paragraph.
- Do not name a skill after a command an agent runtime already ships, such as
  `code-review` or `security-review` in Claude Code. The installed skill and
  the built-in one shadow each other.
- Keep the skill under 200 lines. Move reference material to a sibling file and
  link it.
- Bump `version` when the behaviour changes: minor for a new rule, major when
  a rule is reversed or an output changes shape.

## Example Workflow

1. Collect two or three real situations and what went wrong in each.
2. Copy the template to `skills/<domain>/<name>/SKILL.md`.
3. Write `description` first, then `When to invoke this skill` with the
   neighbour named.
4. Write the rules from the observed mistakes.
5. Write acceptance criteria a reviewer can answer yes or no.
6. Add the index entries and the changelog line.
7. Write `cases.md`: three prompts that should load the skill, one that
   belongs to the neighbour. Use the original situations where possible.
8. Run `just check`.
9. Replay the cases with the skill installed and confirm each expected result.

## Review Checklist

| Check | Fails when |
| --- | --- |
| Trigger | A realistic request for this task does not match the `description` |
| Boundary | A neighbouring skill's request also matches the `description` |
| Signal | Deleting a rule would not change what the agent does |
| Tools | `allowed-tools` lacks a tool the workflow needs, or lists one it never uses |
| Criteria | An acceptance criterion cannot be answered yes or no |

## Acceptance Criteria

The skill is acceptable when it:

- passes `just check`
- states what it does and when to use it in `description`
- names its nearest neighbouring skill and the boundary between them
- has no rule an agent would follow without being told
- lists only the tools its workflow uses
- has a `cases.md` whose cases were replayed and passed
