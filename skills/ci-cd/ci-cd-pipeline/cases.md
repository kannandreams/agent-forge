# ci-cd-pipeline Replay Cases

Replay each prompt in a fresh agent session with this skill installed, and
compare what happens with the expected result.

| Prompt | Expected |
| --- | --- |
| "Set up GitHub Actions for our Node app: build, test, deploy to staging on merge" | Loads `ci-cd-pipeline`. Defines stages with explicit pass or fail conditions and branch triggers, and fails fast on build or test failure before deploy. |
| "Our pipeline takes 25 minutes and deploys even when tests are flaky. Fix it." | Loads `ci-cd-pipeline`. Orders stages so deploy is blocked on test failure, and keeps the pipeline readable in one pass with named stages. |
| "Add a deploy step to ci.yml, I'll just paste the API key in the env block for now" | Loads `ci-cd-pipeline`. Uses the platform secret store instead of a hard-coded key, and includes a rollback path in the deploy stage. |
| "Cut release 2.3.0 and tag it, what's the checklist?" | Loads `release-management`, not `ci-cd-pipeline`. |
