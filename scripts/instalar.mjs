// yarn instalar: instala as dependências de cada projeto, sem mudar os yarn.lock
import { spawnSync } from 'node:child_process';
import path from 'node:path';

import { projetos, raiz } from './projetos.mjs';

for (const projeto of projetos) {
  console.log(`\n=== ${projeto}: yarn install`);

  const { status } = spawnSync('yarn', ['install', '--frozen-lockfile'], {
    cwd: path.join(raiz, projeto),
    stdio: 'inherit',
  });

  if (status !== 0) {
    process.exit(1);
  }
}
