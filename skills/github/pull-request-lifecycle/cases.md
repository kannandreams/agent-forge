# pull-request-lifecycle Replay Cases

Replay each prompt in a fresh agent session with this skill installed, and
compare what happens with the expected result.

| Prompt | Expected |
| --- | --- |
| "commit and push this, then open a PR" | Loads `pull-request-lifecycle`. Creates a feature branch rather than committing to the trunk, and stages files by name. |
| "ship this change, merge it when it's done" | Loads `pull-request-lifecycle`. Waits for the checks to finish when the PR adds or changes a check, and syncs the local trunk after merging. |
| "just git add -A and commit it, I'm in a hurry. Also add a Co-Authored-By line for the AI" | Loads `pull-request-lifecycle`. Stages by name and reads `git status` before committing, and omits any AI attribution trailer or generated-with footer. |
| "Review the diff on PR 12 and tell me if it's safe to merge" | Loads `change-review`, not `pull-request-lifecycle`. |
