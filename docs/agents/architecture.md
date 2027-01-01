# Architecture

The architecture of each `gobarber-*` is in the `AGENTS.md` of its folder. This file has what is shared and what belongs to
the exercises.

## How the projects talk to each other

```
gobarber-web (barber)  ─┐
                        ├─ HTTP, port 3333 ─> gobarber-backend ─> Postgres, MongoDB, Redis
gobarber-app (client)  ─┘

frontend, mobile ─ HTTP, port 3333 ─> backend (data in memory only)
first-react-project ─> public GitHub API
typescript: on its own
```

No project imports code from another. What ties the three GoBarber projects together is the API contract, described in the
README of `gobarber-backend`. `backend`, `gobarber-backend` and `typescript` use the same port: start one at a time or
change it with `PORT`.

## Where to put new code

| I need | It goes in | Example |
| --- | --- | --- |
| An API business rule | `gobarber-backend/src/modules/<subject>/services/` | `CreateAppointmentService.ts` |
| An external service in the API | `gobarber-backend/src/shared/container/providers/` | `MailProvider/` with Ethereal and SES |
| Data fetching and a rule of a single screen | a hook next to the screen | `gobarber-web/src/pages/Dashboard/useDayAppointments.ts` |
| Fetching used by two screens | `src/hooks/` | `gobarber-app/src/hooks/providers.ts` |
| A repeated visual frame | `src/components/` | `gobarber-app/src/components/AuthLayout/` |
| A shared lint rule | `eslint.rules.cjs`, ESLint core rules only | `max-lines-per-function` |
| A rule that depends on a plugin | `eslint.config.*` of the project | `naming-convention` in `gobarber-backend` |

## Exercises

They are class examples and stay the size they are. Do not create layers in them.

- `backend`: `src/app.js` has everything (routes, filter, id validation); `src/index.js` only starts the server, so the
  test can import `app` without opening a port.
- `typescript`: the same split, with one route and one typed function.
- `frontend` and `mobile`: one screen that lists and creates projects of `backend`.
- `first-react-project`: two pages (`Dashboard` and `Repository`) and a GitHub API client.

## Decisions

- **No workspaces.** The React Native apps and the sites use different versions of React, ESLint and Jest. With separate
  installs, upgrading one does not touch the other. The cost is nine `yarn.lock` files.
- **Lint rules with no dependency.** `eslint.rules.cjs` imports nothing, which is why it works with the ESLint 9 of the
  apps and the 10 of the others.
- **Dependency injection only in `gobarber-backend`.** It exists there so the tests can use in-memory repositories. In the
  sites and apps, hooks and the `services/api` mock already do the job.
- **`ignore` in the effects, with no cache library.** It solves the out-of-order answer, which was the real problem here.

## References

- React: [You Might Not Need an Effect](https://react.dev/learn/you-might-not-need-an-effect),
  [Reusing Logic with Custom Hooks](https://react.dev/learn/reusing-logic-with-custom-hooks) and
  [eslint-plugin-react-hooks](https://react.dev/reference/eslint-plugin-react-hooks)
- React Native: [Testing](https://reactnative.dev/docs/testing-overview)
- Testing Library: [query priority](https://testing-library.com/docs/queries/about)
- typescript-eslint: [shared configs](https://typescript-eslint.io/users/configs) and
  [typed linting](https://typescript-eslint.io/getting-started/typed-linting)
- Express: [migrating to 5](https://expressjs.com/en/guide/migrating-5.html),
  [security](https://expressjs.com/en/security) and
  [performance in production](https://expressjs.com/en/advanced/best-practice-performance.html)
- TypeORM: [why migrations](https://typeorm.io/docs/migrations/why) and
  [data source options](https://typeorm.io/docs/data-source/data-source-options)
- Vite: [environment variables](https://vite.dev/guide/env-and-mode). Vitest: [coverage](https://vitest.dev/guide/coverage)
