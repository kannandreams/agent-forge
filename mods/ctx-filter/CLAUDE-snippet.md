## Command output (ctx-filter)

Test commands are summarised by ctx-filter: you see the error lines with context
and the last lines, and the full output is saved to the log path printed at the top.

- If the cause of a failure is not clear from the summary, read or grep the full log
  before changing code.
- If the same failure repeats, ctx-filter shows much more output on its own.
- To get the full output directly, start the command with `CTX_RAW=1`, for example
  `CTX_RAW=1 pytest tests/test_orders.py`.
