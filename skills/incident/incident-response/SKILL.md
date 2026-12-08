---
name: incident-response
version: 2.0.0
description: Run the active phase of a production incident, covering severity, containment, rollback, status updates, and the timeline, until service is stable. Use when something in production is down, degraded, or producing wrong results for users right now.
triggers:
  - "production is down"
  - "outage"
  - "incident"
  - "users are seeing errors"
  - "handle this incident"
  - "something is down"
allowed-tools: [Read, Grep, Bash]
---

# Incident Response Skill

## When to invoke this skill

Use it while users are affected: from the first alert until service is stable
and the follow-up work is recorded.

Do not use it to find the root cause of a stable system. That is
`skills/debugging/debugging/SKILL.md`. Do not use it to write the postmortem.
That is `skills/incident/postmortem/SKILL.md`.

## Inputs

- the symptom and when it started
- affected services, regions, and the share of users affected
- deploys, config changes, and feature flag changes in the last 24 hours
- dashboards, logs, and alerts already available
- who is responding, and who must be told

## Outputs

- a severity, with the reason
- containment and mitigation actions, each with a timestamp
- status updates in the update format below
- a timeline from first signal to stable
- follow-up items for the root cause and for prevention

## Rules

- Mitigate first, diagnose second. A rollback that restores service beats a
  correct diagnosis of a system that is still down.
- If a change shipped shortly before the symptom started, roll it back before
  investigating it. Roll forward only when rollback is impossible or slower.
- Write every action and observation into the timeline as it happens, with a
  UTC timestamp. Memory after the incident is not evidence.
- Change one thing at a time and watch the effect before the next change.
- Ask before any destructive action: deleting data, failing over a primary
  database, purging queues. State what it destroys.
- Send a status update at the interval the severity sets, even when nothing
  changed. "No change, next update at 14:30" is an update.
- Do not name a root cause in updates while it is unconfirmed. Say what is
  known and what is being tried.
- Preserve evidence before restarting or replacing anything: capture logs, a
  heap or thread dump, and the failing request.

## Severity

| Severity | Meaning | Update interval |
| --- | --- | --- |
| SEV1 | Core function unavailable or data being lost for many users | 30 minutes |
| SEV2 | Core function degraded, or unavailable for a subset of users | 60 minutes |
| SEV3 | Non-core function impaired, or a workaround exists | When the state changes |

Raise severity as soon as the evidence supports it. Lower it only after the
mitigation holds.

## Update Format

```text
[SEV2] <service>: <user-visible symptom>
Status: investigating | mitigating | monitoring | resolved
Impact: <who is affected and how>
Now: <what is being done>
Next update: <UTC time>
```

## Example Workflow

1. Confirm the symptom from a second source: a dashboard, a log, a request.
2. Set the severity and send the first update.
3. Check changes in the last 24 hours. Roll back the likeliest one.
4. If service is not restored, contain: shed load, disable the feature flag,
   fail over, or scale.
5. Record each action and its effect in the timeline.
6. When metrics hold at normal for a full update interval, mark it resolved.
7. Record follow-up items: root cause, prevention, and the postmortem owner.

## Acceptance Criteria

The response is complete when:

- service is restored, or an explicit escalation path is recorded
- the severity and its reason are stated
- the timeline has a UTC timestamp for every action
- every status update followed the update format and interval
- follow-up items exist for the root cause and the postmortem
