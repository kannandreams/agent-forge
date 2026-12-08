# debugging Replay Cases

Replay each prompt in a fresh agent session with this skill installed, and
compare what happens with the expected result.

| Prompt | Expected |
| --- | --- |
| "test_checkout fails on CI but passes locally, why is this failing?" | Loads `debugging`. Reads the full error output, checks recent commits and environment differences first, and tries to reproduce before forming theories. |
| "Users report the invoice total is wrong sometimes. Investigate this bug." | Loads `debugging`. Narrows to the failing component, applies a fix, and confirms the original symptom is gone in the same context. |
| "It crashes with a NullPointerException, just add a null check and push" | Loads `debugging`. Traces the data source of the null to the root cause and verifies the symptom is gone instead of shipping an unverified guard. |
| "Checkout is down for everyone right now, what do we do?" | Loads `incident-response`, not `debugging`. |
