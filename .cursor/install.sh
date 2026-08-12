#!/usr/bin/env bash
set -euo pipefail

# Repository bootstrap for AccountPulse (FastAPI backend + React/Vite frontend).
# Idempotent: safe to run repeatedly against cached or partially prepared state.

REPO_ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
cd "$REPO_ROOT"

# python3-venv is required to create the backend virtualenv but is missing from
# the base image, so install it if it is not already present.
if ! python3 -m venv --help >/dev/null 2>&1; then
  sudo apt-get update -qq
  sudo apt-get install -y -qq python3.12-venv
fi

# Backend: isolated virtualenv with pinned dependencies.
python3 -m venv backend/.venv
backend/.venv/bin/pip install --upgrade pip
backend/.venv/bin/pip install -r backend/requirements.txt

# Frontend: install exactly what the lockfile pins.
npm --prefix frontend ci

echo "AccountPulse install complete."
