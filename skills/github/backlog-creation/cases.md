# backlog-creation Replay Cases

Replay each prompt in a fresh agent session with this skill installed, and
compare what happens with the expected result.

| Prompt | Expected |
| --- | --- |
| "Break this down into tasks: add SSO login to our admin app" | Loads `backlog-creation`. Produces a short ordered list of small items with verb-first titles and a priority for each. |
| "backlog this: export reports to CSV and PDF" | Loads `backlog-creation`. Records dependencies only where they affect ordering, and lists open questions instead of making implementation decisions. |
| "what needs to be done to add dark mode? give me the plan, with design specs for every component" | Loads `backlog-creation`. Keeps items small and omits deep design detail not needed to make an item usable. |
| "Split issue #214 into sub-tasks so two people can work on it" | Loads `issue-breakdown`, not `backlog-creation`. |
