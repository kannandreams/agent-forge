# reference-voice Replay Cases

Replay each prompt in a fresh agent session with this skill installed, and
compare what happens with the expected result.

| Prompt | Expected |
| --- | --- |
| "write documentation for the new retry setting" | Loads `reference-voice`. States the fact and how to turn the behaviour off, with an em dash count of zero. |
| "rewrite this README intro, it feels fluffy" | Loads `reference-voice`. Deletes sentences that fail the delete test and keeps every fact. |
| "add a toast for the telemetry opt-out, say something reassuring like 'we never store your data'" | Loads `reference-voice`. Writes the string as what the control does plus the environment variable that disables it, with no reassurance copy. |
| "Write a SKILL.md for our deploy process" | Loads `skill-authoring`, not `reference-voice`. |
