---
name: release-management
version: 1.2.0
description: Plan and run a software release, covering scope, validation, release notes, rollback, and an explicit go-ahead before tagging or publishing. Use when preparing, cutting, tagging, or publishing a version.
triggers:
  - "plan a release"
  - "release checklist"
  - "ship this version"
  - "prepare release"
  - "cut a release"
allowed-tools: [Read, Write, Bash]
---

# Release Management Skill

## When to invoke this skill

Plan and coordinate a software release with enough structure to reduce
avoidable release risk.

Do NOT use this for ongoing deployment automation or CI pipeline setup: this
skill is about the human planning and coordination around a specific release
event: what goes in, what gets validated, and how to roll back.

## Inputs

- release scope
- target version or tag
- linked work items
- deployment constraints
- rollback considerations
- validation requirements

## Outputs

- release checklist
- validation steps
- release notes outline
- rollback notes
- post-release checks

## Rules

- Keep release scope explicit.
- Verify the release candidate before publishing.
- Include rollback thinking in the plan.
- Avoid mixing release work with unrelated feature work.
- Do not tag or publish without an explicit go-ahead from the author. A merged
  change and a green pipeline are not a decision to release. Let work
  accumulate on the trunk, run the checks, and wait to be told.
- Treat authorization to merge as separate from authorization to release.
  Someone who has said to land changes without asking has not said to ship
  them.

## Example Workflow

1. Confirm what is going into the release.
2. Validate that linked work is complete.
3. Prepare release notes and deployment notes.
4. Run required checks.
5. Execute the release.
6. Verify post-release health.
7. Record follow-up items.

## Acceptance Criteria

The release plan is complete when it:

- lists the release scope
- includes validation and rollback notes
- identifies any unresolved release blockers
- provides a post-release verification step
