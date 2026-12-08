# cli-first-tool-design Replay Cases

Replay each prompt in a fresh agent session with this skill installed, and
compare what happens with the expected result.

| Prompt | Expected |
| --- | --- |
| "I want to build a tool that audits our repos for stale branches. Where do I start?" | Loads `cli-first-tool-design`. Proposes the smallest useful command set with input and output artifacts for each command, and defers any dashboard. |
| "cli-first design for a log summarizer, what commands should v1 have?" | Loads `cli-first-tool-design`. Keeps output deterministic with explicit file locations, and lists explicit non-goals for v1. |
| "Let's make a web dashboard for the dependency checker, I'll sketch the React components now" | Loads `cli-first-tool-design`. Redirects to proving the workflow in a batch CLI first and stages the dashboard in a later roadmap step instead of starting UI work. |
| "Design the REST API for our order service" | Loads `service-design`, not `cli-first-tool-design`. |
