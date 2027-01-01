# Tests

## Levels

| Level | Where | What is fake |
| --- | --- | --- |
| Unit | `gobarber-backend/src/**/*.spec.ts` | Repositories and providers (`fakes/`) |
| Routes | `gobarber-backend/src/shared/infra/http/app.spec.ts` | The same fakes, behind the real Express |
| Integration | `gobarber-backend/src/shared/infra/http/app.integration.ts` | Only the sending of e-mail |
| Screen | `*.test.tsx` in the sites and `__tests__/` in the apps | The API and, in the apps, the native parts |
| Tools | `scripts/projects.test.mjs` | Nothing |

There is no automated end-to-end test in a browser or on a device.

## Commands

```bash
yarn test                                    # root: tools and the eight projects
yarn projects test --only=gobarber-web       # one project
cd gobarber-web && npx vitest run src/pages/Dashboard     # one file (Vitest)
cd gobarber-app && npx jest CreateAppointment --coverage=false   # one file (Jest)
```

Integration, in `gobarber-backend`, with `APP_SECRET` and `POSTGRES_PASS` in `.env`:

```bash
docker compose up -d --wait
yarn test:integration
```

Port already in use? `POSTGRES_PORT`, `MONGO_PORT` and `REDIS_PORT` apply to both Compose and the tests.

## Conventions

- A test describes what the person sees or what the API answers. No checking of a component's internal state.
- In the screens, open the whole application: `renderApp('/address')` in `gobarber-web`, `openApp()` in `gobarber-app`.
- Query by role or text (`getByRole`, `getByText`). `testID` only for what the device draws, such as the calendar.
- A date rule freezes the clock (`vi.setSystemTime`, `jest.useFakeTimers({ now })`, `Date.now` in the services). A test
  that depends on today's date breaks by itself.
- An out-of-order answer is tested by holding the promise: see "ignores a late answer" in `Dashboard` and in
  `CreateAppointment`.
- New repository or provider in the API: the fake follows the same interface, and the real implementation gets its coverage
  in the integration test.

## Coverage

99% in lines, functions, branches and statements in the eight projects. Below that, `yarn test` fails.

| Project | Where the threshold is |
| --- | --- |
| `backend` | `c8` in `package.json` |
| `frontend`, `first-react-project`, `gobarber-web` | `thresholds` in `vite.config` |
| `mobile`, `typescript`, `gobarber-backend`, `gobarber-app` | `coverageThreshold` in `jest.config.js` |

Only what has no rules is left out: entry point, configuration, migrations and type declarations. Each README lists the
files and the reason.
