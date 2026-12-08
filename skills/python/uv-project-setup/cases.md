# uv-project-setup Replay Cases

Replay each prompt in a fresh agent session with this skill installed, and
compare what happens with the expected result.

| Prompt | Expected |
| --- | --- |
| "set up python project for a new API service" | Loads `uv-project-setup`. Initializes with uv, adds dependencies with `uv add`, and runs commands through `uv run`. |
| "replace poetry with uv in this repo" | Loads `uv-project-setup`. Replaces install steps locally and in CI with `uv sync`, and commits `uv.lock` for an application. |
| "pip install requests and run this one-off script" | Loads `uv-project-setup`. Uses `uv run --with requests` instead of a bare `pip install`. |
| "Decide how to lay out pyproject.toml and our directory tree for a library" | Loads `packaging-standards`, not `uv-project-setup`. |
