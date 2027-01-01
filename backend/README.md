# backend

First Node exercise of GoStack: a projects API made with Express.
The projects are kept in memory only (they disappear when the server restarts).

## How to run

It needs Node 24 and Yarn 1.

```bash
yarn            # installs the dependencies
yarn dev        # starts at http://localhost:3333 and restarts on every change
yarn start      # starts without restarting
```

The port can be changed with the `PORT` variable.

## Routes

| Method | Route           | What it does                                 |
| ------ | --------------- | -------------------------------------------- |
| GET    | `/projects`     | Lists the projects (`?title=` filters)       |
| POST   | `/projects`     | Creates a project with `title` and `owner`   |
| PUT    | `/projects/:id` | Replaces `title` and `owner` of a project    |
| DELETE | `/projects/:id` | Deletes a project                            |

## Business rules

All of them are in `src/app.js`.

- Each project gets a new `id` in UUID format when it is created (`POST /projects`).
- The list can be filtered by a part of the title (`GET /projects?title=`). The filter is case-sensitive. Projects without a title do not show up in the filtered result.
- In the routes with `:id`, the `id` has to be a UUID. If it is not, the answer is `400` with `Invalid Project ID.` (`validateProjectId`).
- Changing or deleting a project that does not exist answers `400` with `Project not found!`.
- Changing a project replaces `title` and `owner` with what was sent and keeps the `id`.
- Deleting a project answers `204` with no content.
- There is no field validation: a project can be created without `title` and without `owner`.
- Every request is timed and shows up in the terminal with the method and the URL (`logRequest`).
- The API accepts calls from any origin (open CORS).

## Tests

```bash
yarn test    # with coverage
yarn lint    # ESLint + Prettier
```

The tests are in `src/app.test.js` and use Node's own test runner with `supertest`.
Coverage is measured by `c8` and the command fails if statements, branches, functions or lines drop below 99% (configured in `package.json`, key `c8`).

Only `src/index.js`, which just starts the server, is left out of the coverage.
