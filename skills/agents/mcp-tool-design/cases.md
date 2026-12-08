# mcp-tool-design Replay Cases

Replay each prompt in a fresh agent session with this skill installed, and
compare what happens with the expected result.

| Prompt | Expected |
| --- | --- |
| "Build an MCP server for our orders API" | Loads `mcp-tool-design`. Proposes tools around agent tasks such as `search_orders`, not one tool per endpoint, and marks write tools. |
| "The agent keeps calling get_user when it should call find_customer" | Loads `mcp-tool-design`. Rewrites both descriptions to say when to use each over the other. |
| "Add a delete_records tool that takes a search query" | Loads `mcp-tool-design`. Marks it destructive and requires explicit record identifiers instead of a query. |
| "Design the command-line interface for our release tool" | Loads `cli-first-tool-design`, not `mcp-tool-design`. |
