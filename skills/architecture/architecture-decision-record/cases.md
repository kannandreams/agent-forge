# architecture-decision-record Replay Cases

Replay each prompt in a fresh agent session with this skill installed, and
compare what happens with the expected result.

| Prompt | Expected |
| --- | --- |
| "We picked Postgres over DynamoDB for orders, write an ADR" | Loads `architecture-decision-record`. Writes one ADR numbered after the last in the folder, with at least two options and the cost of each. |
| "Record the decision to move from REST polling to webhooks" | Loads `architecture-decision-record`. States negative consequences the team accepts and sets the status to `Proposed`. |
| "We're switching off Redis queues. Update ADR-0004 to say we use SQS now" | Loads `architecture-decision-record`. Writes a new ADR and marks ADR-0004 `Superseded by` it instead of editing the accepted ADR. |
| "Design the new notifications service end to end" | Loads `service-design`, not `architecture-decision-record`. |
