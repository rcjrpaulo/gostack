import assert from 'node:assert/strict';
import { existsSync, readdirSync } from 'node:fs';
import path from 'node:path';
import { describe, it } from 'node:test';

import {
  commandsForFiles,
  parseArguments,
  buildTasks,
  projects,
  root,
} from './projects.mjs';

describe('project list', () => {
  it('has every folder at the root that is a project', () => {
    const folders = readdirSync(root).filter(folder =>
      existsSync(path.join(root, folder, 'package.json')),
    );

    assert.deepEqual([...projects].sort(), folders.sort());
  });

  it('every project has the required scripts', () => {
    const required = ['lint', 'format:check', 'test', 'coverage'];
    const tasks = buildTasks({
      scripts: required,
      selected: projects,
    });

    assert.equal(tasks.length, projects.length * required.length);
  });
});

describe('parseArguments', () => {
  it('uses every project when there is no filter', () => {
    assert.deepEqual(parseArguments(['lint', 'build']), {
      scripts: ['lint', 'build'],
      selected: projects,
    });
  });

  it('accepts the filter in any position', () => {
    assert.deepEqual(parseArguments(['--only=mobile,backend', 'lint']), {
      scripts: ['lint'],
      selected: ['mobile', 'backend'],
    });
  });

  it('refuses a project that does not exist and a call without a script', () => {
    assert.throws(() => parseArguments(['lint', '--only=mobil']), /mobil/);
    assert.throws(() => parseArguments(['--only=mobile']), /Say which script/);
  });
});

describe('buildTasks', () => {
  const scripts = { backend: { lint: '' }, frontend: { lint: '', build: '' } };
  const readScripts = project => scripts[project] ?? {};

  it('refuses a script that no project has', () => {
    assert.throws(
      () =>
        buildTasks({ scripts: ['lnit'], selected: ['backend'] }, readScripts),
      /lnit/,
    );
  });

  it('skips the script the project does not have', () => {
    assert.deepEqual(
      buildTasks(
        { scripts: ['lint', 'build'], selected: ['backend', 'frontend'] },
        readScripts,
      ),
      [
        { project: 'backend', script: 'lint' },
        { project: 'frontend', script: 'lint' },
        { project: 'frontend', script: 'build' },
      ],
    );
  });
});

describe('commandsForFiles', () => {
  const at = file => path.join(root, file);

  it('uses the tools of the project, with paths relative to it', () => {
    assert.deepEqual(commandsForFiles([at('gobarber-web/src/App.tsx')]), [
      'yarn -s --cwd gobarber-web prettier --write --ignore-unknown --ignore-path ../.prettierignore "src/App.tsx"',
      'yarn -s --cwd gobarber-web eslint --fix --no-warn-ignored "src/App.tsx"',
    ]);
  });

  it('does not mix up frontend and backend, nor call ESLint for JSON', () => {
    const commands = commandsForFiles([
      at('gobarber-backend/tsconfig.json'),
      at('backend/src/app.js'),
    ]);

    assert.equal(commands.length, 3);
    assert.match(commands[0], /--cwd backend prettier .*"src\/app.js"$/);
    assert.match(commands[1], /--cwd backend eslint .*"src\/app.js"$/);
    assert.match(
      commands[2],
      /--cwd gobarber-backend prettier .*"tsconfig.json"$/,
    );
  });

  it('uses the Prettier of the root for a file outside the projects', () => {
    assert.deepEqual(commandsForFiles([at('eslint.rules.cjs')]), [
      'prettier --write --ignore-unknown "eslint.rules.cjs"',
    ]);
  });
});
