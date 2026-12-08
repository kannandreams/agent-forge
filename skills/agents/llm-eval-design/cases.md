# llm-eval-design Replay Cases

Replay each prompt in a fresh agent session with this skill installed, and
compare what happens with the expected result.

| Prompt | Expected |
| --- | --- |
| "Is the new summarization prompt actually better than the old one?" | Loads `llm-eval-design`. Runs the baseline and the candidate on the same set and reports scores per category with run-to-run spread. |
| "Build an eval set for our support-ticket classifier" | Loads `llm-eval-design`. Draws cases from real tickets including known failures, and grades the label with exact match rather than a model grader. |
| "Use GPT to score answers 1 to 10 for quality and compare two models" | Loads `llm-eval-design`. Splits the score into one grader per criterion and checks the model grader against human labels before trusting it. |
| "What tests should cover the new pricing module?" | Loads `test-strategy`, not `llm-eval-design`. |
