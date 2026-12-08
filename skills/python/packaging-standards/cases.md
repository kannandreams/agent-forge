# packaging-standards Replay Cases

Replay each prompt in a fresh agent session with this skill installed, and
compare what happens with the expected result.

| Prompt | Expected |
| --- | --- |
| "package this project, it's a small CLI library with some dev tools" | Loads `packaging-standards`. Recommends `pyproject.toml` with a `src/` layout and separates runtime from development dependencies. |
| "src layout or flat layout for our new package?" | Loads `packaging-standards`. Defaults to `src/` and names the strong reason that would justify flat. |
| "set up packaging for our lib, add tox, nox, hatch, and pre-commit too" | Loads `packaging-standards`. Avoids tool sprawl in v1 and keeps dependency management reproducible with a lockfile. |
| "Create a new python project and install dependencies with uv" | Loads `uv-project-setup`, not `packaging-standards`. |
