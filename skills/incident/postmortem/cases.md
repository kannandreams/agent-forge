# postmortem Replay Cases

Replay each prompt in a fresh agent session with this skill installed, and
compare what happens with the expected result.

| Prompt | Expected |
| --- | --- |
| "The checkout outage is fixed. Write up the postmortem from the incident channel log" | Loads `postmortem`. Builds a UTC timeline with a source per entry and states time to detect and time to mitigate. |
| "Do the RCA for last night's database failover" | Loads `postmortem`. Separates the trigger from several contributing causes instead of naming one root cause. |
| "Write the incident review. It happened because Sam pushed a bad config" | Loads `postmortem`. Names the role and the system gap that allowed the push, not the person, and gives each action item an owner and a due date. |
| "Checkout is returning 500s right now, help" | Loads `incident-response`, not `postmortem`. |
