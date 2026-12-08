# agent-handoff Replay Cases

Replay each prompt in a fresh agent session with this skill installed, and
compare what happens with the expected result.

| Prompt | Expected |
| --- | --- |
| "Spin up a subagent to fix the flaky tests while we do the docs" | Loads `agent-handoff`. Sends a brief with a goal and a completion check, the files in scope, and the return shape. |
| "I'm out of time today, write a handoff so a new session can finish this" | Loads `agent-handoff`. Lists approaches already ruled out with reasons, and the real output of the current checks. |
| "Delegate the parser bug, I'm pretty sure it's the regex on line 40" | Loads `agent-handoff`. Gives the failing test and its output as facts and marks the regex as a hypothesis, not the cause. |
| "Break issue 52 into tasks" | Loads `issue-breakdown`, not `agent-handoff`. |
