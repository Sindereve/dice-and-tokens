# Contributing to fami

## Development workflow

Branch from `dev` and open pull requests against `dev`. Reserve `main` for releases.
See the [three-iteration plan](docs/fami.md) for the mobile app and API scope.

Set up the backend and install the Git hook from the repository root.

```bash
uv sync --project backend --locked
backend/.venv/bin/pre-commit install --config backend/.pre-commit-config.yaml
```

## Commits

All commits follow [Conventional Commits](https://www.conventionalcommits.org/):

```
<type>(<scope>): <short description>
```

Types: `feat`, `fix`, `docs`, `style`, `refactor`, `test`, `chore`.
Scope is the service: `backend`, `frontend`, or `repo` for root-level changes
(e.g. `feat(backend): ...`, `chore(repo): update CI`).

## Branches

`feature/<short-name>`, `fix/<short-name>`, `chore/<short-name>`.
Use lowercase, hyphen-separated names: `feature/user-auth`, `fix/token-expiry`.

## Pull requests

- One logical change per PR.
- CI must be green before merge.
- At least one approving review.

## Code quality

All services must pass their CI checks before merge. CI is the source of
truth - if it's green locally but red in CI, CI wins.

Rules that apply everywhere:
- No `--no-verify` on commits unless agreed in the PR.
- Fix root causes; don't suppress warnings (`# type: ignore`, lint disables)
  without a comment explaining why.
- New code must be covered by tests where it makes sense.

## Services

- **Backend** - setup and checks: [`backend/README.md`](backend/README.md)
- **Mobile app** - [setup and checks](frontend/README.md)
