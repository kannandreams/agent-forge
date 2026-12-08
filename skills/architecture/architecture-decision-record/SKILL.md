---
name: architecture-decision-record
version: 1.0.0
description: Record one significant technical decision as an ADR, with its context, the options considered, the choice, and its consequences. Use when a team chooses a framework, datastore, protocol, or pattern that is costly to reverse, or asks why something was built the way it was.
triggers:
  - "write an adr"
  - "architecture decision record"
  - "record this decision"
  - "why did we choose"
  - "document the tradeoff"
allowed-tools: [Read, Grep, Glob, Write]
---

# Architecture Decision Record Skill

## When to invoke this skill

Use it when one decision needs to be written down so that a later reader can
tell what was chosen, what else was considered, and why.

Do not use it to design a whole service. That is
`skills/architecture/service-design/SKILL.md`, which may produce several ADRs.

## Inputs

- the decision to be made, or already made
- the forces: requirements, constraints, deadlines, team skills, costs
- the options that were seriously considered
- the existing ADR folder and its numbering, often `docs/adr/` or `docs/decisions/`

## Outputs

- one ADR file from [`templates/adr_template.md`](../../../templates/adr_template.md),
  numbered after the last one in the folder
- a `Superseded by` link added to any ADR this one replaces

## Rules

- One decision per ADR. If the text says "and we also decided", split it.
- Write the context so a reader who joins next year understands the forces
  without asking anyone. Include numbers: load, budget, deadline.
- List at least two real options, including doing nothing when that was
  possible. Give each its main cost, not only the chosen option's benefits.
- State the consequences, including the negative ones the team accepts.
  An ADR with no downside was not a decision.
- Never rewrite an accepted ADR. To change a decision, write a new ADR and
  mark the old one `Superseded by ADR-NNNN`.
- Use the status values `Proposed`, `Accepted`, `Superseded`, `Rejected`.
- Keep it under two pages. Link to design docs and benchmarks for detail.

## Example Workflow

1. Find the ADR folder and the highest existing number. Create one if none
   exists, starting at `0001`.
2. Write the title as the decision: "Use PostgreSQL for order storage".
3. Write the context: the problem and the forces.
4. List the options with their main benefit and main cost.
5. State the decision and its consequences.
6. Set the status to `Proposed` until the team accepts it.
7. Link any superseded ADR both ways.

## Acceptance Criteria

The ADR is acceptable when it:

- records exactly one decision
- has a context a newcomer can follow without asking
- lists at least two options with the cost of each
- states negative consequences the team accepts
- has a status and, where relevant, a supersedes link
