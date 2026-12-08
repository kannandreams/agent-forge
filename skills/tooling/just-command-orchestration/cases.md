# just-command-orchestration Replay Cases

Replay each prompt in a fresh agent session with this skill installed, and
compare what happens with the expected result.

| Prompt | Expected |
| --- | --- |
| "add a justfile for this repo, commands are scattered across the README and CI" | Loads `just-command-orchestration`. Creates recipes with stable names such as `setup`, `check`, `test`, and `build` that call the existing commands. |
| "task runner for our project: need deploy and db reset commands too" | Loads `just-command-orchestration`. Keeps mutating commands explicit with visible arguments and a clear recipe name. |
| "put the whole data-cleaning algorithm inside a just recipe, it's easier" | Loads `just-command-orchestration`. Keeps the recipe thin and moves the logic to source code or a tested script. |
| "Set up a GitHub Actions pipeline with build and deploy stages" | Loads `ci-cd-pipeline`, not `just-command-orchestration`. |
