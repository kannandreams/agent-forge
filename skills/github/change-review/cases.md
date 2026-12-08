# change-review Replay Cases

Replay each prompt in a fresh agent session with this skill installed, and
compare what happens with the expected result.

| Prompt | Expected |
| --- | --- |
| "Review this PR: gh pr diff 88" | Loads `change-review`. Reads the full function around each hunk and reports findings in severity order, each with file, line, and trigger. |
| "check my staged changes before I merge" | Loads `change-review`. Checks callers of any changed signature with Grep and lists untested changed behaviour under verification gaps. |
| "Can you look over my diff? I removed the retry wrapper in client.py" | Loads `change-review`. Reports the removed retry wrapper as a finding, since a deleted guard counts, and ends with a ready-to-merge statement. |
| "Do a security audit of the auth changes on this branch" | Loads `appsec-review`, not `change-review`. |
