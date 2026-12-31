#!/usr/bin/env sh
# Conferido pelos hooks: no Node 22 os testes do gobarber-app travam, e o nvm separa o Yarn por versão do Node.
if [ "$(node -p 'process.versions.node.split(".")[0]')" -lt 24 ]; then
  echo "Este repositório usa Node 24. Rode: nvm use"
  exit 1
fi
if ! command -v yarn >/dev/null 2>&1; then
  echo "Yarn não encontrado neste Node. Rode: corepack enable (ou npm install -g yarn)"
  exit 1
fi
