// List of the projects and rules to run a package.json script in each one.
// They are not Yarn workspaces on purpose: joining the dependencies would change
// how the React Native apps resolve theirs. Each project keeps its own yarn.lock.
import { readFileSync } from 'node:fs';
import path from 'node:path';

export const root = path.resolve(import.meta.dirname, '..');

export const projects = [
  'backend',
  'frontend',
  'mobile',
  'typescript',
  'first-react-project',
  'gobarber-backend',
  'gobarber-web',
  'gobarber-app',
];

/** Splits the requested scripts from the `--only=project,project` filter. */
export function parseArguments(args) {
  const filter = args.find(arg => arg.startsWith('--only='));
  const scripts = args.filter(arg => arg !== filter);
  const selected = filter
    ? filter.slice('--only='.length).split(',')
    : projects;
  const unknown = selected.filter(name => !projects.includes(name));

  if (!scripts.length) {
    throw new Error('Say which script to run. Example: yarn projects lint');
  }

  if (unknown.length) {
    throw new Error(`Unknown project: ${unknown.join(', ')}`);
  }

  return { scripts, selected };
}

const projectScripts = project =>
  JSON.parse(readFileSync(path.join(root, project, 'package.json'), 'utf8'))
    .scripts;

/**
 * Tasks to run: a script is only included where the project has it. A script that
 * no project has is a typo and must not pass as if it had worked.
 */
export function buildTasks(
  { scripts, selected },
  readScripts = projectScripts,
) {
  const missing = scripts.filter(
    script => !projects.some(project => script in readScripts(project)),
  );

  if (missing.length) {
    throw new Error(`No project has the script: ${missing.join(', ')}`);
  }

  return selected.flatMap(project => {
    const available = readScripts(project);

    return scripts
      .filter(script => script in available)
      .map(script => ({ project, script }));
  });
}

/**
 * lint-staged commands: each file is checked with the tools of its own project.
 * A file at the root uses the Prettier of the root.
 */
export function commandsForFiles(files) {
  const paths = list => list.map(file => `"${file}"`).join(' ');
  const relativeFiles = files.map(file => path.relative(root, file));

  const perProject = projects.flatMap(project => {
    const projectFiles = relativeFiles
      .filter(file => file.startsWith(`${project}/`))
      .map(file => path.relative(project, file));

    if (!projectFiles.length) {
      return [];
    }

    const code = projectFiles.filter(file => /\.[cm]?[jt]sx?$/.test(file));

    return [
      `yarn -s --cwd ${project} prettier --write --ignore-unknown --ignore-path ../.prettierignore ${paths(projectFiles)}`,
      ...(code.length
        ? [
            `yarn -s --cwd ${project} eslint --fix --no-warn-ignored ${paths(code)}`,
          ]
        : []),
    ];
  });

  const rootFiles = relativeFiles.filter(
    file => !projects.some(project => file.startsWith(`${project}/`)),
  );

  return [
    ...perProject,
    ...(rootFiles.length
      ? [`prettier --write --ignore-unknown ${paths(rootFiles)}`]
      : []),
  ];
}
