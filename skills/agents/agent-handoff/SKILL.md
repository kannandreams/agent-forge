---
name: agent-handoff
version: 1.0.0
description: Write a handoff brief that lets another agent, a subagent, or a later session continue a task without the original context. Use when delegating work to a subagent, ending a session mid-task, or passing work between agents or people.
triggers:
  - "hand this off"
  - "write a handoff"
  - "brief a subagent"
  - "continue in a new session"
  - "delegate this task"
allowed-tools: [Read, Write, Bash]
---

# Agent Handoff Skill

## When to invoke this skill

Use it when work moves to a reader who has none of the current context: a
subagent, a fresh session, another agent, or a person picking it up tomorrow.

Do not use it to plan the work from scratch. That is
`skills/github/issue-breakdown/SKILL.md`. Do not use it for the record of a
finished change. That is the pull request, from
`skills/github/pull-request-lifecycle/SKILL.md`.

## Inputs

- the goal, and how the receiver will know it is done
- what has been done, and what has been tried and ruled out
- the current state: branch, files changed, commands that pass or fail
- decisions already made, and who made them
- the receiver's limits: tools, permissions, time

## Outputs

- a handoff brief in the format below, either sent as the delegation prompt
  or saved where the receiver will look (`HANDOFF.md`, an issue comment)

## Rules

- Write for a reader with zero context. Every term, path, and decision the
  receiver needs is in the brief or linked from it.
- State the goal as an outcome with a check: "`just check` passes and the
  PR is open", not "work on the checks".
- Say what is ruled out and why. A receiver that does not know an approach
  failed will try it again.
- Give facts, not your conclusion as a fact. "Test X fails with Y on line Z"
  lets the receiver judge; "the bug is in the parser" anchors it on a guess.
- Mark decisions that are settled. The receiver should not reopen a choice
  the user already made.
- Bound the scope: what to touch, what not to touch, when to stop and ask.
- Say what to return and in what shape, so the result can be used without
  rework.
- Include no secrets. Point to where a credential lives, never its value.

## Format

```markdown
## Goal
<Outcome, and the check that proves it.>

## Context
<What the receiver must know: repository, branch, key files, terms.>

## Done So Far
## Ruled Out
<Approach, and why it failed.>

## Settled Decisions
## Scope
- In:
- Out:
- Stop and ask when:

## Return
<What to report back, and its shape.>
```

## Example Workflow

1. Write the goal and its check.
2. Run the current checks and record their real output.
3. List what was done, what failed, and why.
4. Copy settled decisions verbatim from the user's words.
5. Bound the scope and the stop conditions.
6. Reread the brief as a stranger. Add every path or term you had to infer.

## Acceptance Criteria

The handoff is acceptable when:

- the goal has an objective completion check
- a reader with no prior context could start without asking a question
- ruled-out approaches are listed with reasons
- settled decisions are marked as settled
- scope, stop conditions, and the return shape are stated
- it contains no secret values
