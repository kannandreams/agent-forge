# appsec-review Replay Cases

Replay each prompt in a fresh agent session with this skill installed, and
compare what happens with the expected result.

| Prompt | Expected |
| --- | --- |
| "is this secure? I added a login endpoint that builds SQL from the username" | Loads `appsec-review`. Reports the injection with a file and line reference, marked as a confirmed vulnerability. |
| "secrets check on this repo before we release" | Loads `appsec-review`. Searches config files, CI configs, and docs as well as source, and does not echo any secret found. |
| "we bumped three dependencies in the lockfile, check for vulnerabilities" | Loads `appsec-review`. Treats the dependency changes as elevated risk and separates confirmed vulnerabilities from hardening suggestions. |
| "Review this PR for bugs and missing tests" | Loads `change-review`, not `appsec-review`. |
