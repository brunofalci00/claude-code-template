# Stack adapter — Python package (PyPI)

## Commands (CLAUDE.md kernel)
- Test: `pytest`
- Typecheck: `mypy <package>`
- Lint/format: `ruff check .` (and `ruff format .`)

## permissions.allow / ask
Allow: `Bash(pytest*)`, `Bash(ruff*)`, `Bash(mypy*)`, `Bash(python -m build*)`.
Ask (gated by the pre-publish hook): `Bash(twine upload*)`, `Bash(poetry publish*)`.

## Version & publish
- Version lives in `pyproject.toml` (`[project] version = "x.y.z"`, or `[tool.poetry]`).
  Bump it (or `poetry version <rule>`) via `/release`, then tag `vX.Y.Z`.
- Build + publish: `python -m build` then `twine upload dist/*` (or `poetry publish --build`,
  or `uv build && uv publish`). The pre-publish hook checks version-bumped + CHANGELOG entry.
- Ship only intended files (`[tool.setuptools.packages]` / `MANIFEST.in`); exclude tests/secrets.

## Public surface
What `__init__.py` re-exports (and `__all__`) is the contract. `/api-check` reviews changes to it.

## Examples must run
Make examples executable: `doctest` in docstrings + `pytest --doctest-modules`, or runnable
`examples/` exercised by a test. A broken example is a failing test.
