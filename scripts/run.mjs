// yarn projects <script> [<script>...] [--only=project,project]
import { spawnSync } from 'node:child_process';
import path from 'node:path';

import { buildTasks, parseArguments, root } from './projects.mjs';

const failures = [];

for (const { project, script } of buildTasks(
  parseArguments(process.argv.slice(2)),
)) {
  console.log(`\n=== ${project}: yarn ${script}`);

  const { status } = spawnSync('yarn', ['-s', 'run', script], {
    cwd: path.join(root, project),
    stdio: 'inherit',
  });

  if (status !== 0) {
    failures.push(`${project}: ${script}`);
  }
}

if (failures.length) {
  console.error(`\nFailed in:\n- ${failures.join('\n- ')}`);
  process.exit(1);
}
