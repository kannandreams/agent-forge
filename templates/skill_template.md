# Skill Template

Copy this file to `skills/<domain>/<skill-name>/SKILL.md`. The directory name
and the `name` field must match. Replace every `<...>` placeholder.

```markdown
---
name: <skill-name>
version: 1.0.0
description: <What it does, in one sentence.> Use when <the situations and phrasings that should load it>.
triggers:
  - "<phrase a user would actually type>"
  - "<another phrase>"
allowed-tools: [Read]
---

# <Skill Title> Skill

## When to invoke this skill

<The situation, in one or two sentences.>

Do not use it for <the nearest neighbouring task>. That is
`<other-skill-name>`.

## Inputs

- <what the agent must know or be given before starting>

## Outputs

- <each artifact the skill produces>

## Rules

- <A rule the agent would get wrong without being told. One line of reason
  when the reason is not obvious.>

## Example Workflow

1. <step>

## Acceptance Criteria

The output is acceptable when it:

- <a check a reviewer can answer yes or no>
```

## Replay Cases

Every skill has a `cases.md` beside its `SKILL.md`: three prompts that should
load the skill, each with one behaviour a rule requires, and one prompt that
belongs to the nearest neighbour.

```markdown
# <skill-name> Replay Cases

Replay each prompt in a fresh agent session with this skill installed, and
compare what happens with the expected result.

| Prompt | Expected |
| --- | --- |
| "<realistic request>" | Loads `<skill-name>`. <behaviour a rule requires> |
| "<request for the neighbour>" | Loads `<neighbour>`, not `<skill-name>`. |
```

## Field Notes

- `description` is what an agent reads when deciding whether to load the
  skill. It carries both what the skill does and when to use it.
- `triggers` lists phrasings for humans and for tools that index them. Agents
  that follow the Agent Skills format match on `description`, so a phrasing
  missing from `description` may never load the skill.
- `allowed-tools` lists only the tools the workflow needs. A skill that runs
  `git` needs `Bash`; a skill that edits files needs `Edit` or `Write`.
- Optional sections, such as a reference table, an output format, or a
  checklist, go between `Rules` and `Acceptance Criteria`.

See [skill-authoring](../skills/meta/skill-authoring/SKILL.md) for how to
decide what goes in each section.
