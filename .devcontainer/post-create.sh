#!/usr/bin/env bash
set -euo pipefail

copilot_plugins=(
  canvas-apps
  dataverse
  model-apps
  power-automate
  power-pages
)

dotnet tool restore

python -m venv "${HOME}/.venv"

chmod +x .devcontainer/bin/pac

npm install --global @github/copilot
copilot plugin marketplace add microsoft/power-platform-skills
for plugin in "${copilot_plugins[@]}"; do
  copilot plugin install "${plugin}@power-platform-skills"
done
copilot plugin list
