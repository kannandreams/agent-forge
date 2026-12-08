# test-strategy Replay Cases

Replay each prompt in a fresh agent session with this skill installed, and
compare what happens with the expected result.

| Prompt | Expected |
| --- | --- |
| "what should I test for the new refund feature?" | Loads `test-strategy`. Ranks risks by failure cost and gives a test layer for each risk. |
| "is this tested enough to ship? we have 92% coverage" | Loads `test-strategy`. Does not treat the coverage percentage as the goal, and names what is deliberately left untested. |
| "unit or integration test for our Postgres upsert logic?" | Loads `test-strategy`. Recommends a real database in an integration test where SQL semantics matter, rather than a fake. |
| "test_refund fails with a timeout, find out why" | Loads `debugging`, not `test-strategy`. |
