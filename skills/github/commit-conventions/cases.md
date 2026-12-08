# commit-conventions Replay Cases

Replay each prompt in a fresh agent session with this skill installed, and
compare what happens with the expected result.

| Prompt | Expected |
| --- | --- |
| "write a commit message for this diff, I fixed the off-by-one in pagination" | Loads `commit-conventions`. Writes `fix(...)`-style subject in imperative lower case under 72 characters with no full stop. |
| "which commit type is adding a new SKILL.md to this repo?" | Loads `commit-conventions`. Answers `feat`, since a new skill is the product, and a typo fix in a skill is `docs`. |
| "My staged diff has a new endpoint and an unrelated rename refactor. One commit ok?" | Loads `commit-conventions`. Recommends splitting with `git add -p` into one commit per type. |
| "commit this and push it, then open the PR" | Loads `pull-request-lifecycle`, not `commit-conventions`. |
