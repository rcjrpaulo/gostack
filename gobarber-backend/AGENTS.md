# gobarber-backend

GoBarber API in Express 5 and TypeScript. General rules in [`../AGENTS.md`](../AGENTS.md); business rules in the
[`README.md`](README.md); tables and cache in [`../docs/agents/database.md`](../docs/agents/database.md).

## Path of a request

```
routes → middlewares → controller → service → repository/provider interface ← implementation
```

Example, `POST /appointments`: `appointments.routes.ts` requires a login, `AppointmentsController` reads the body and calls
`CreateAppointmentService`, which applies the rules and only knows `IAppointmentsRepository`, `INotificationsRepository`
and `ICacheProvider`.

## Folders

```
src/modules/<subject>/        appointments, notifications, users
  dtos/                       input of the repositories
  infra/http/                 routes, controllers, middlewares
  infra/typeorm/              entities (or Mongo schemas) and the real repositories
  repositories/               interfaces; fakes/ has the in-memory versions for the tests
  services/                   one class per use case, with a run() method
src/shared/container/         registration of the implementations and providers (cache, e-mail, templates, files)
src/shared/infra/             Express app, connections and migrations
src/config/                   reading of the environment variables
```

## Rules of this project

- A service does not import Express, TypeORM or Redis. It receives everything in the constructor, with `@inject('Name')`.
- A controller has no rules: it reads the request, resolves the service in the container and answers.
- A rule error is `throw new AppError(message, code)`. The single handler is in `shared/infra/http/app.ts`. In Express 5 a
  rejected promise already reaches it, so there is no try/catch in controllers.
- A new dependency of a service: interface in `repositories/` or `models/`, implementation, fake and registration in
  `shared/container/index.ts`. Without the registration the unit tests pass and the route breaks;
  `shared/container/index.spec.ts` exists to catch that.
- Whoever creates an appointment clears the cache of that day; whoever creates a user clears `providers-list`. A new write
  that changes one of those lists has to do the same.
- `date-fns` uses the server's time zone: the hours from 8:00 to 17:00 are those of the time zone the API runs in.

## Tests

`*.spec.ts` next to the code, with the fakes. `app.integration.ts` uses the three databases: `docker compose up -d --wait`,
then `yarn test:integration`. It only touches the `gobarber_test` databases.
