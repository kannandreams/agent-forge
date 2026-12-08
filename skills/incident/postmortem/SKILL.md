---
name: postmortem
version: 1.0.0
description: Write a blameless postmortem for a resolved incident, with a timeline, impact, contributing causes, and owned action items. Use after an outage or incident is stable and someone asks for a postmortem, incident review, or RCA write-up.
triggers:
  - "write a postmortem"
  - "incident review"
  - "rca"
  - "root cause analysis write-up"
  - "what went wrong last night"
allowed-tools: [Read, Grep, Bash, Write]
---

# Postmortem Skill

## When to invoke this skill

Use it once an incident is resolved and the team needs a written record of
what happened, why, and what will change.

Do not use it while users are still affected. That is
`skills/incident/incident-response/SKILL.md`. Do not use it to hunt for a bug
that never reached production. That is `skills/debugging/debugging/SKILL.md`.

## Inputs

- the incident timeline and status updates from the response
- alerts, dashboards, and logs covering the incident window
- the changes deployed before the incident started
- the responders, for facts the record does not hold

## Outputs

- a postmortem document in the format below
- action items, each with an owner, a due date, and a tracking link

## Rules

- Blameless: describe what people did and what the system let them do. Name
  roles, not people. "The deploy tool allowed a rollout to all regions at
  once" leads to a fix; "the engineer deployed carelessly" does not.
- Every timeline entry has a UTC timestamp and a source: an alert, a log
  line, a chat message, a commit.
- Separate the trigger from the contributing causes. The trigger is the
  event that started the incident. Contributing causes are the conditions
  that let it reach users or last as long as it did. Most incidents have
  several.
- Ask why detection took as long as it did, and why mitigation did. Time to
  detect and time to mitigate are usually where the cheapest fixes are.
- Each action item prevents recurrence, shortens detection, or shortens
  mitigation. Say which. "Be more careful" is not an action item.
- Prefer a few owned actions over many unowned ones. An action with no owner
  and no date will not happen.
- State what is still unknown. Do not fill a gap with a guess.

## Format

```markdown
# Postmortem: <title>

Date: <YYYY-MM-DD> · Severity: <SEV> · Status: <draft | reviewed>

## Summary
<Two or three sentences: what users saw, for how long, and the fix.>

## Impact
<Who was affected, how many, for how long. Numbers with their source.>

## Timeline (UTC)
| Time | Event | Source |
| --- | --- | --- |

## Trigger
## Contributing Causes
## What Went Well
## Open Questions

## Action Items
| Action | Type (prevent, detect, mitigate) | Owner | Due | Link |
| --- | --- | --- | --- | --- |
```

## Example Workflow

1. Collect the response timeline, alerts, and deploy history.
2. Rebuild the timeline with a source for every entry.
3. Mark first impact, detection, mitigation, and resolution. Compute time to
   detect and time to mitigate.
4. Identify the trigger, then ask what let it reach users and what made it
   last. Each answer is a contributing cause.
5. Draft action items against each cause. Assign owners.
6. List the open questions. Circulate the draft for review.

## Acceptance Criteria

The postmortem is acceptable when it:

- names no individual as a cause
- gives every timeline entry a UTC time and a source
- states time to detect and time to mitigate
- separates the trigger from contributing causes
- gives every action item a type, an owner, and a due date
- lists unknowns instead of guessing
