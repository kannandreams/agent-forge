# artifact-driven-integration Replay Cases

Replay each prompt in a fresh agent session with this skill installed, and
compare what happens with the expected result.

| Prompt | Expected |
| --- | --- |
| "We need to build a tool that reads the manifest.json our build system emits and generates docs from it. How should we hook in?" | Loads `artifact-driven-integration`. Defines how the manifest is discovered and loaded, and parses only the fields the docs need. |
| "Plan how our dashboard should consume the schema export from the data team, nothing fancy" | Loads `artifact-driven-integration`. Proposes checked-in fixtures to test artifact loading and resolution, and states failure behaviour for a missing or malformed file. |
| "Easiest way for my script to know what routes the other app has? I was going to import its internal router module." | Loads `artifact-driven-integration`. Recommends reading a generated artifact instead of coupling to the internal router, and names the non-goals for runtime coupling. |
| "Our service needs to call the billing service's live REST API and retry on 503s, design the client" | Loads `service-design`, not `artifact-driven-integration`. |
