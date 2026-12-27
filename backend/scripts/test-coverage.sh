#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")/.."

uv run pytest tests --cov=src --cov-report=term-missing --cov-fail-under=85

check_layer_coverage() {
    local layer="$1" threshold="$2"
    # A service may not have introduced this layer yet.
    if compgen -G "src/modules/*/$layer" >/dev/null; then
        uv run coverage report --include="src/modules/*/$layer/**/*.py" --fail-under="$threshold"
    fi
}

check_layer_coverage domain 95
check_layer_coverage application 90
