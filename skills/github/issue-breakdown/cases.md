# issue-breakdown Replay Cases

Replay each prompt in a fresh agent session with this skill installed, and
compare what happens with the expected result.

| Prompt | Expected |
| --- | --- |
| "Break down this issue: #301 Migrate user settings to the new API" | Loads `issue-breakdown`. Produces 3 to 10 independently executable tasks, each with a verification point. |
| "make this issue actionable, the body is two lines" | Loads `issue-breakdown`. Calls out missing information as follow-up questions before inventing scope. |
| "decompose issue #77 into tasks, and add a few extras you think we should do while we're there" | Loads `issue-breakdown`. Preserves the original intent of the issue and does not add unrelated scope. |
| "Plan the Q3 milestone across the platform, mobile, and data teams" | Loads `project-milestone`, not `issue-breakdown`. |
