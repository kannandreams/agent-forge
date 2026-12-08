# service-design Replay Cases

Replay each prompt in a fresh agent session with this skill installed, and
compare what happens with the expected result.

| Prompt | Expected |
| --- | --- |
| "We're adding a notifications service. Help me define what it owns and what it exposes." | Loads `service-design`. Writes a responsibility statement that draws a narrow boundary around what the service owns versus consumes. |
| "Review this API design before we start coding: POST /orders, GET /orders/{id}, calls payments and inventory" | Loads `service-design`. Defines the failure mode for each call path, including what happens when payments or inventory is unavailable or returns unexpected data. |
| "Sketch the service layout for our new search backend, I'm thinking repository, factory, manager, and adapter layers" | Loads `service-design`. Surfaces at least one operational concern and drops layers that have no current need. |
| "Write the tool that reads the build manifest and prints a report as a command-line program" | Loads `cli-first-tool-design`, not `service-design`. |
