---
name: test-strategy
version: 2.0.0
description: Decide what to test, at which layer, and in what order for a codebase, feature, or change, starting from the highest-risk behaviour. Use when planning tests for new work, judging whether existing tests are enough, or choosing between unit, integration, and end-to-end tests.
triggers:
  - "test strategy"
  - "testing plan"
  - "what should I test"
  - "is this tested enough"
  - "unit or integration test"
allowed-tools: [Read, Grep, Glob, Write]
---

# Test Strategy Skill

## When to invoke this skill

Use it before writing tests for a feature or change, or when deciding whether
the existing tests give enough confidence to ship.

Do not use it to write the test code itself. That is an execution step that
follows from the plan. Do not use it to diagnose a failing test. That is
`skills/debugging/debugging/SKILL.md`.

## Inputs

- the feature, system, or diff in scope
- what breaks, and for whom, if this behaviour is wrong
- the existing tests and how long the suite takes
- external dependencies: databases, queues, third-party APIs, clocks

## Outputs

- the risks in scope, ranked
- for each risk: the test layer, the scenario, and whether a test exists
- the order in which to add the missing tests
- what is deliberately left untested, and why

## Rules

- Rank risks by what a failure costs, not by how easy the code is to test.
- Test at the lowest layer that can observe the failure. Move up a layer only
  when the failure lives in the seam between components.
- Use a real dependency in integration tests when a fake would hide the bug
  being guarded against: SQL semantics, serialization, time zones.
- Every bug fix gets a test that fails before the fix.
- A test that never fails when the code is broken is cost without value.
  Mutate the code once by hand and confirm the test catches it.
- Name what is not tested. An unstated gap reads as coverage.
- Do not set a coverage percentage as the goal. It rewards testing easy code.

## Risk To Layer

| Risk | Layer | Example |
| --- | --- | --- |
| Pure logic: parsing, calculation, rules | Unit | Price rounding at currency boundaries |
| Contract between your components | Integration | Repository writes and reads back the same record |
| Contract with an external system | Integration with a real or containerized dependency, or a contract test | Migration runs on the production database engine |
| A user-critical path across the system | End-to-end, few and stable | Sign up, pay, receive receipt |
| Concurrency, ordering, retries | Integration with controlled timing | Two writers on the same row |
| Configuration and deploy | Smoke test after deploy | Health endpoint returns the new version |

## Example Workflow

1. List the behaviours in scope and what each failure would cost.
2. Rank them. Keep the top five to ten.
3. Assign each a layer using the table.
4. Check which already have a test that would fail if the behaviour broke.
5. Order the missing tests: highest risk first, cheapest within a tie.
6. Record what is left untested and why.

## Acceptance Criteria

The strategy is acceptable when it:

- ranks risks by the cost of failure
- assigns every listed risk a layer and a concrete scenario
- separates existing tests from missing ones
- states what is not tested and why
- is specific enough that someone else could write the tests from it
