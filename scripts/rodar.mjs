// yarn projetos <script> [<script>...] [--so=projeto,projeto]
import { spawnSync } from 'node:child_process';
import path from 'node:path';

import { lerArgumentos, montarTarefas, raiz } from './projetos.mjs';

const falhas = [];

for (const { projeto, script } of montarTarefas(
  lerArgumentos(process.argv.slice(2)),
)) {
  console.log(`\n=== ${projeto}: yarn ${script}`);

  const { status } = spawnSync('yarn', ['-s', 'run', script], {
    cwd: path.join(raiz, projeto),
    stdio: 'inherit',
  });

  if (status !== 0) {
    falhas.push(`${projeto}: ${script}`);
  }
}

if (falhas.length) {
  console.error(`\nFalhou em:\n- ${falhas.join('\n- ')}`);
  process.exit(1);
}
