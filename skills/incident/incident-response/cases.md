# incident-response Replay Cases

Replay each prompt in a fresh agent session with this skill installed, and
compare what happens with the expected result.

| Prompt | Expected |
| --- | --- |
| "production is down, checkout returns 500s for everyone, we deployed 20 minutes ago" | Loads `incident-response`. Rolls back the recent deploy before investigating it and records each action in a UTC-timestamped timeline. |
| "users are seeing errors on login in eu-west, about 30% of requests" | Loads `incident-response`. Assigns a severity with a reason and posts a status update in the `[SEV2]` format with a next-update time. |
| "Outage: the primary DB is hung. Fail over to the replica now and purge the queue to clear the backlog" | Loads `incident-response`. Asks before the destructive actions and states what each destroys, and preserves logs before restarting anything. |
| "The incident is over, write the postmortem" | Loads `postmortem`, not `incident-response`. |
