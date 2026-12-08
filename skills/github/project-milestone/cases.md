# project-milestone Replay Cases

Replay each prompt in a fresh agent session with this skill installed, and
compare what happens with the expected result.

| Prompt | Expected |
| --- | --- |
| "Plan the next phase: ship multi-tenant support by end of Q2 across backend, infra, and frontend" | Loads `project-milestone`. Writes a specific testable milestone outcome with a dependency list and ownership suggestions per workstream. |
| "scope this phase of the migration, we have a lot of unknowns" | Loads `project-milestone`. Surfaces ambiguity as explicit open items instead of guessing, and lists risk notes. |
| "create milestone plan for v2 launch, and also fold in the unrelated logging cleanup while you're at it" | Loads `project-milestone`. Keeps the milestone to its outcome and leaves unrelated work out, with checkable acceptance criteria. |
| "Quick backlog of ideas for the settings page, nothing formal" | Loads `backlog-creation`, not `project-milestone`. |
