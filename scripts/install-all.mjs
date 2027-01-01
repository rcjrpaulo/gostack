// yarn install:all: installs the dependencies of each project, without changing the yarn.lock files
import { spawnSync } from 'node:child_process';
import path from 'node:path';

import { projects, root } from './projects.mjs';

for (const project of projects) {
  console.log(`\n=== ${project}: yarn install`);

  const { status } = spawnSync('yarn', ['install', '--frozen-lockfile'], {
    cwd: path.join(root, project),
    stdio: 'inherit',
  });

  if (status !== 0) {
    process.exit(1);
  }
}
