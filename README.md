# GoStack

[![CI](https://github.com/rcjrpaulo/gostack/actions/workflows/ci.yml/badge.svg)](https://github.com/rcjrpaulo/gostack/actions/workflows/ci.yml)

Projects from Rocketseat's GoStack bootcamp: built in 2020 and upgraded in December 2026. They are **study projects**.
The main one is **GoBarber**, a complete barbershop booking system: API, the barber's site and the client's app.

The code, comments and docs are in English. The text the user sees on the screens is in Portuguese.

## Screens

Screenshots of the projects running on my machine, with fictional data. There are more in the README of each folder.

<a href="gobarber-web"><img src="gobarber-web/docs/screenshots/schedule.png" alt="GoBarber: appointments of the day, with the calendar" width="800"></a>

| GoBarber web: login | GitHub Explorer |
| --- | --- |
| <a href="gobarber-web"><img src="gobarber-web/docs/screenshots/login.png" alt="GoBarber: login screen" height="300"></a> | <a href="first-react-project"><img src="first-react-project/docs/screenshots/search.png" alt="GitHub Explorer: repository search" height="300"></a> |

| GoBarber app: login | Hairdressers | Booking | Exercise app |
| --- | --- | --- | --- |
| <a href="gobarber-app"><img src="gobarber-app/docs/screenshots/login.png" alt="GoBarber app: login" height="420"></a> | <a href="gobarber-app"><img src="gobarber-app/docs/screenshots/dashboard.png" alt="GoBarber app: list of hairdressers" height="420"></a> | <a href="gobarber-app"><img src="gobarber-app/docs/screenshots/book.png" alt="GoBarber app: choosing the hour" height="420"></a> | <a href="mobile"><img src="mobile/docs/screenshots/list.png" alt="Exercise app: list of projects" height="420"></a> |

## GoBarber (main project)

| Folder | What it is | Stack |
| --- | --- | --- |
| [`gobarber-backend`](gobarber-backend) | Booking API | Node 24, TypeScript, Express 5, TypeORM, Postgres, MongoDB, Redis |
| [`gobarber-web`](gobarber-web) | Site used by the barber | React 19, TypeScript, Vite 8, styled-components |
| [`gobarber-app`](gobarber-app) | App used by the client | React Native 0.89, TypeScript, React Navigation 7 |

What is worth looking at:

- **Isolated rules in the API.** Each use case is a class that only knows interfaces
  ([`CreateAppointmentService`](gobarber-backend/src/modules/appointments/services/CreateAppointmentService.ts)). The
  unit tests use in-memory repositories, and a separate test uses real Postgres, MongoDB and Redis.
- **Screens separated from data fetching.** Small hooks make the requests and apply the rules
  ([`useDayAppointments`](gobarber-web/src/pages/Dashboard/useDayAppointments.ts),
  [`useDayAvailability`](gobarber-app/src/pages/CreateAppointment/useDayAvailability.ts)) and discard an answer that
  arrives out of order.
- **Tests based on what the person sees.** The site and the app are opened whole in the test, with only the API replaced.
- **Written business rules.** The README of each project lists the rules and the file where each one lives, including the
  known limitations.

## Exercises

Small on purpose: they are the first classes.

| Folder | What it is |
| --- | --- |
| [`backend`](backend) | Projects API in Express |
| [`frontend`](frontend) | React page that lists and creates projects |
| [`mobile`](mobile) | React Native app that lists and creates projects |
| [`typescript`](typescript) | Introduction to TypeScript with Express |
| [`first-react-project`](first-react-project) | GitHub repository search in React |

## How to run

It needs Node 24 and Yarn 1. For GoBarber, Docker as well.
`nvm` keeps global programs separate per Node version: if `yarn` is not found in Node 24, run `corepack enable`
(or `npm install -g yarn`). The commit and push hooks use Yarn too.

```bash
yarn && yarn install:all           # root tools and dependencies of the eight projects

cd gobarber-backend
cp .env.example .env               # fill in APP_SECRET and POSTGRES_PASS
docker compose up -d --wait        # Postgres, MongoDB and Redis
yarn migration:run && yarn dev:server

cd ../gobarber-web                 # in another terminal
yarn dev
```

For a single project, go into its folder, run `yarn` and follow its README.

## Development

```bash
yarn lint             # ESLint on the eight projects (yarn lint:fix fixes)
yarn format:check     # Prettier (yarn format fixes)
yarn typecheck        # TypeScript projects
yarn test             # fails if coverage drops below 99%
yarn build            # builds the APIs and the sites; in the apps, the Android JavaScript bundle
yarn check:all        # all of that at once

yarn projects test --only=gobarber-web,gobarber-app    # only some projects
```

Running `yarn` at the root turns the hooks on: formatting and lint on commit, Conventional Commits messages, lint and
coverage on push.

Each project has its own dependencies, with no workspaces, so that upgrading a site does not touch the apps. The other
decisions are in [`docs/agents/architecture.md`](docs/agents/architecture.md), and the rules for contributing, with or
without an AI agent, in [`AGENTS.md`](AGENTS.md).

## License

[MIT](LICENSE). The images and the layout come from the Rocketseat course and the fonts belong to their authors: they are not
covered by it.
