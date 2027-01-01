# typescript

Introductory TypeScript exercise of GoStack: an Express server with one route and one typed function.

## How to run

It needs Node 24 and Yarn 1.

```bash
yarn            # installs the dependencies
yarn dev        # compiles and starts at http://localhost:3333 on every change
yarn build      # compiles to the dist folder
yarn start      # runs what was compiled
yarn typecheck  # only checks the types
yarn lint       # ESLint + Prettier
```

The port can be changed with the `PORT` variable.

## Business rules

- `GET /` answers `Hello World` (`src/routes.ts`, function `helloWorld`). Before answering, the route builds a sample user with `createUser`; that user is neither saved nor returned.
- `createUser` returns an object with `name`, `email`, `password` and `techs` (`src/services/CreateUser.service.ts`).
- `name` is optional. Without it, the user gets an empty name (`''`).
- Each item of `techs` can be a text or an object with `title` and `experience`. That rule is enforced by the types, at compile time.

## Tests

```bash
yarn test
```

The tests sit next to the code (`*.spec.ts`) and use Jest with `@swc/jest` and `supertest`.
The command fails if statements, branches, functions or lines drop below 99% (`jest.config.js`).

Only `src/index.ts`, which just starts the server, is left out of the coverage.
