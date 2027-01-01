# AGENTS.md

Collection of eight projects from the GoStack bootcamp (Rocketseat, 2020), upgraded in December 2026. Each folder is an
independent project. GoBarber (`gobarber-backend`, `gobarber-web`, `gobarber-app`) is the product: booking appointments
with barbers. The other five are exercises and should stay small.

This file applies to the whole repository. The three `gobarber-*` folders also have an `AGENTS.md` with the architecture
of the project: read both before changing anything.

## Where to read

| File | When to read it |
| --- | --- |
| [`gobarber-backend/AGENTS.md`](gobarber-backend/AGENTS.md) | Going to change the API |
| [`gobarber-web/AGENTS.md`](gobarber-web/AGENTS.md) | Going to change the barber's site |
| [`gobarber-app/AGENTS.md`](gobarber-app/AGENTS.md) | Going to change the client's app |
| [`docs/agents/architecture.md`](docs/agents/architecture.md) | Want to know where to put code, how the projects talk to each other or what the exercises are like |
| [`docs/agents/testing.md`](docs/agents/testing.md) | Going to write or run tests |
| [`docs/agents/database.md`](docs/agents/database.md) | Going to change a table, migration, cache or notification |
| `README.md` of each folder | Business rules, with the file where each one lives |
| `docs/agents/skills/` | Guides to plan, implement, review, test and simplify (also as `/plan`, `/implement`...) |

## Language

- **Everything in the repository is in English:** code, comments, file names, tables and columns, API routes and
  fields, tests, docs, commits and PRs.
- **What the user reads is in Portuguese:** screen text, labels, placeholders, alerts, form messages, the e-mail and the
  notification text. Tests that check visible text expect it in Portuguese.

## Absolute constraints

1. **No Yarn workspaces at the root.** Each project has its own `yarn.lock`. Joining the dependencies would change how
   the React Native apps resolve theirs. The root only has tools.
2. **The API contract is shared.** A route, field or message that changes in `gobarber-backend` breaks `gobarber-web` and
   `gobarber-app`. The change is only done when all three have been checked.
3. **Do not change the stored keys:** `@GoBarber:token` and `@GoBarber:user` (browser and device) and
   `@GithubExplorer:repositories`. Whoever already uses them would lose the session or the list.
4. **An existing migration is not edited.** A table change is a new migration, and `synchronize` is never turned on.
5. **The coverage threshold does not go down** (99% in every project) and a new file does not go on the exclusion list
   just to pass.
6. **A linter rule is not turned off for a whole project.** Exceptions are per folder, with the reason written in the
   config.
7. **React Native is upgraded as a block.** `react`, `react-native` and `@react-native/*` follow the upgrade guide; do not
   upgrade just one.

## Stack

| Project | Language | Main pieces | Tests |
| --- | --- | --- | --- |
| `gobarber-backend` | TypeScript 6 | Express 5, TypeORM (Postgres and MongoDB), Redis, tsyringe | Jest, ts-jest, supertest |
| `gobarber-web` | TypeScript 7 | React 19, Vite 8, React Router 8, styled-components, Unform | Vitest, Testing Library |
| `gobarber-app` | TypeScript 6 | React Native 0.89, React Navigation 7, styled-components, Unform | Jest, Testing Library |
| `backend` | JavaScript | Express 5 | `node --test`, c8 |
| `frontend` | JavaScript | React 19, Vite 8 | Vitest, Testing Library |
| `mobile` | JavaScript | React Native 0.89 | Jest, Testing Library |
| `typescript` | TypeScript 7 | Express 5 | Jest, SWC |
| `first-react-project` | TypeScript 7 | React 19, Vite 8, GitHub API | Vitest, Testing Library |

Node 24 (`.nvmrc`) and Yarn 1. On Node 22 the `gobarber-app` tests hang with no error message.

In the projects marked with TypeScript 7, `tsc` is version 7 (`@typescript/native`) and the `typescript` package points to
version 6, because typescript-eslint still uses the old API. Do not "fix" that duplication.

## Root folders

```
backend/ frontend/ mobile/ typescript/ first-react-project/   exercises
gobarber-backend/ gobarber-web/ gobarber-app/                 the product
scripts/            list of the projects and running a script in each one
eslint.rules.cjs    shared ESLint limits and rules (no dependencies)
.prettierrc .editorconfig .prettierignore   apply to every folder
docs/agents/        documentation for agents
```

## Commands

At the root:

```bash
yarn && yarn install:all       # root tools and dependencies of the eight projects
yarn lint                      # also: format:check, typecheck, coverage, build
yarn projects lint --only=gobarber-web,gobarber-app
yarn check:all                 # everything CI runs, except the tests with databases
```

Inside each project the same names apply: `yarn lint`, `lint:fix`, `format`, `format:check`, `test`, `coverage`, and
`typecheck` and `build` where they exist. In the apps, `yarn bundle:android` proves that Metro resolves every module; it
does not generate an APK. The tests with real databases are `yarn test:integration` in `gobarber-backend`.

## Lint, formatting and hooks

- Prettier: one `.prettierrc` at the root. Markdown, `android/`, `ios/` and templates are left out (`.prettierignore`).
- ESLint: each project has its own config, with the recommended presets of its technology, and adds the rules from
  `eslint.rules.cjs`: up to 400 lines per file, 80 per function, complexity 15.
- `pre-commit`: Prettier and ESLint on the changed files only, with the tools of each file's project.
- `commit-msg`: Conventional Commits. `pre-push`: lint and coverage of the eight projects.
- New project: add it to the list in `scripts/projects.mjs`, to the CI matrix and to `dependabot.yml`. A test enforces the
  first one.

## Git and publishing

- Branch off `master`, PR with the template from `.github/`. Messages in English, with the folder as scope:
  `fix(gobarber-web): ...`.
- A formatting-only commit goes into `.git-blame-ignore-revs`.
- There is no automatic publishing: nothing in this repository is online.

## Security

- `.env` is never versioned; a new variable goes into `gobarber-backend/.env.example` without a real value.
- In the apps and the sites everything is public: there is no place for a secret in `gobarber-web` or `gobarber-app`.
- A user only leaves the API through `instanceToInstance`, which hides the password and builds `avatar_url`.
- The known limitations of the API are in the README of `gobarber-backend`. Do not promise otherwise in the docs.

## Definition of Done

- [ ] `yarn check:all` passes; if a repository, migration or API route changed, so does `yarn test:integration`
- [ ] The new test fails without the change
- [ ] Changed the API contract? `gobarber-web` and `gobarber-app` were checked
- [ ] The screen was opened. With no device or emulator for the app, say so in the PR
- [ ] The rules table in the project's README points to the right file
