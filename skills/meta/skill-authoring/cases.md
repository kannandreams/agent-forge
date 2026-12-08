# skill-authoring Replay Cases

Replay each prompt in a fresh agent session with this skill installed, and
compare what happens with the expected result.

| Prompt | Expected |
| --- | --- |
| "Write a skill for our database migration process" | Loads `skill-authoring`. Starts from the mistakes an agent makes without the skill, and writes a description beginning with the action then `Use when`. |
| "My skill is not triggering when I ask for it. Review this skill." | Loads `skill-authoring`. Checks that every trigger phrasing is in `description` and that the nearest neighbour is named in the invocation section. |
| "improve this skill, it's 400 lines with a long reference table inline" | Loads `skill-authoring`. Moves reference material to a sibling file to keep the skill under 200 lines, and bumps `version` for the change. |
| "Rewrite this README section so it reads cleanly" | Loads `reference-voice`, not `skill-authoring`. |
