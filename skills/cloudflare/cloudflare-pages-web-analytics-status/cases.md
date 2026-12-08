# cloudflare-pages-web-analytics-status Replay Cases

Replay each prompt in a fresh agent session with this skill installed, and
compare what happens with the expected result.

| Prompt | Expected |
| --- | --- |
| "Here's the wrangler pages deployment list and the analytics JSON for the last 24h. Is analytics working on our site?" | Loads `cloudflare-pages-web-analytics-status`. Classifies the status (healthy, no traffic, stale data, not enabled, or inconclusive) with an evidence table naming source and timestamp. |
| "Web Analytics shows 0 visits for the last hour on our Pages project, is it broken?" | Loads `cloudflare-pages-web-analytics-status`. Ties the conclusion to the time window and reports no traffic rather than a failure when the data source is available. |
| "Do I need to set up an MCP server to check Pages analytics in our CI job for one known project?" | Loads `cloudflare-pages-web-analytics-status`. States that MCP is not needed and recommends a deterministic script or API query with a scoped token, without printing any token. |
| "Set up a GitHub Actions workflow that deploys our site to Cloudflare Pages" | Loads `ci-cd-pipeline`, not `cloudflare-pages-web-analytics-status`. |
