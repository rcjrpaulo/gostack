#!/usr/bin/env sh
# Checked by the hooks: on Node 22 the gobarber-app tests hang, and nvm keeps a separate Yarn per Node version.
if [ "$(node -p 'process.versions.node.split(".")[0]')" -lt 24 ]; then
  echo "This repository uses Node 24. Run: nvm use"
  exit 1
fi
if ! command -v yarn >/dev/null 2>&1; then
  echo "Yarn not found in this Node. Run: corepack enable (or npm install -g yarn)"
  exit 1
fi
