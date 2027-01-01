# GoBarber - backend

GoBarber's API, the project of the GoStack bootcamp: booking appointments with service providers (barbers).

Made with Express 5, TypeScript, TypeORM (Postgres and MongoDB), Redis and tsyringe.
Study project, used by [`gobarber-web`](../gobarber-web) and [`gobarber-app`](../gobarber-app).

## Architecture in a few lines

- One module per subject (`appointments`, `users`, `notifications`), with one class per use case in `services/`.
- The service receives interfaces in the constructor (tsyringe). In production they are Postgres, MongoDB and Redis; in the tests, in-memory classes.
- The controller only translates the request. A rule error is an `AppError`, answered in a single place.

Details in [`AGENTS.md`](AGENTS.md).

## How to run

It needs Node 24, Yarn 1 and Postgres, MongoDB and Redis (`docker-compose.yml` starts all three).

```bash
yarn                      # installs the dependencies
cp .env.example .env      # then fill in APP_SECRET and POSTGRES_PASS
docker compose up -d --wait   # starts Postgres, MongoDB and Redis
yarn migration:run        # creates the tables in Postgres
yarn dev:server           # starts at http://localhost:3333
```

Other commands:

```bash
yarn typecheck            # checks the types
yarn lint                 # ESLint + Prettier
yarn build                # compiles to the dist folder
yarn start                # runs what was compiled
yarn migration:revert     # undoes the last migration
```

With `MAIL_DRIVER=ethereal` the e-mails go to an Ethereal test inbox and the link to see the e-mail shows up in the terminal.
With `MAIL_DRIVER=ses` the e-mails go out through Amazon SES (it needs the `AWS_*` variables).

## Routes

The routes marked "yes" in the Login column need the `Authorization: Bearer <token>` header.

| Method | Route | Login | What it does |
| ------ | ----- | ----- | ------------ |
| POST | `/users` | no | Creates a user |
| PATCH | `/users/avatar` | yes | Replaces the user's photo (file in the `avatar` field) |
| POST | `/sessions` | no | Logs in and returns the token |
| GET | `/profile` | yes | Shows the profile of whoever is logged in |
| PUT | `/profile` | yes | Changes name, e-mail and password |
| POST | `/password/forgot` | no | Sends the password recovery e-mail |
| POST | `/password/reset` | no | Changes the password using the token from the e-mail |
| GET | `/providers` | yes | Lists the providers |
| GET | `/providers/:id/month-availability` | yes | Free days of the provider in the month (`?month=&year=`) |
| GET | `/providers/:id/day-availability` | yes | Free hours of the provider on the day (`?day=&month=&year=`) |
| POST | `/appointments` | yes | Creates an appointment (`provider_id`, `date`) |
| GET | `/appointments/me` | yes | Schedule of the logged-in provider on the day (`?day=&month=&year=`) |
| GET | `/files/:file` | no | Returns an uploaded photo |

## Business rules

The paths below are inside `src/`.

### Users

- There cannot be two users with the same e-mail: `Email address already used.` (400) — `modules/users/services/CreateUserService.ts`.
- The password is stored as a hash (bcrypt), never as text — `modules/users/providers/HashProvider/implementations/BCryptHashProvider.ts`.
- The password never shows up in the API answers; instead of the name of the photo file, the API returns `avatar_url` — `modules/users/infra/typeorm/entities/User.ts`.
- Every user is also a provider.

### Login and token (JWT)

- The login needs the right e-mail and password. If either is wrong, the answer is always the same: `Incorrect email/password combination.` (401) — `modules/users/services/AuthenticateUserService.ts`.
- The token is signed with `APP_SECRET`, holds the user id and is valid for 1 day — `config/auth.ts`.
- Routes that require a login answer, without a token, `JWT token is missing` (401). With a token that is invalid, expired or signed with another secret, `Invalid JWT token` (401) — `modules/users/infra/http/middlewares/ensureAuthenticated.ts`.
- The server does not start without `APP_SECRET` — `shared/infra/http/server.ts`.

### Profile

- It is only possible to see and change your own profile. If the user of the token no longer exists: `User not found.` (404) — `modules/users/services/ShowProfileService.ts`.
- The e-mail cannot be changed to one that already belongs to another user: `E-mail already in use.` (400).
- To change the password, the old password has to be given, and it has to be right.
- Name and e-mail are always replaced with the values sent — `modules/users/services/UpdateProfileService.ts`.

### Photo (avatar)

- Only the logged-in user changes their own photo. Without a file: `Avatar file is required.` (400) — `modules/users/infra/http/controllers/UserAvatarController.ts`.
- The file is saved with 20 random characters before the original name — `config/upload.ts`.
- When a new photo is sent, the old one is deleted — `modules/users/services/UpdateUserAvatarService.ts`.
- The photos are in `tmp/uploads` and are returned at `/files/<file>` — `shared/container/providers/StorageProvider/implementations/DiskStorageProvider.ts`.

### Password recovery

- The e-mail given has to belong to a user: `E-mail does not exists` (400).
- Each request creates a new token and sends an e-mail with the link `APP_WEB_URL/reset-password?token=<token>` — `modules/users/services/SendForgotPasswordEmailService.ts`.
- The token is valid for 2 hours. After that: `Token to reset password expired.` (400).
- A token that does not exist: `User token does not exists.` (404). The user of the token no longer exists: `User does not exists.` (404).
- The new password is also stored as a hash — `modules/users/services/ResetPasswordService.ts`.
- The token is not deleted after it is used: within the 2 hours it can be used again.

### Providers

- The list has every user except whoever is logged in.
- The list is kept in the cache (Redis), one per user, and the cache is only cleared when a new user is created (known limitation: a name or photo changed in the profile does not show up in the list until then) — `modules/appointments/services/ListProvidersService.ts` and `modules/users/services/CreateUserService.ts`.

### Appointments

Rules in `modules/appointments/services/CreateAppointmentService.ts`:

- Every appointment starts on the hour: 13:35 becomes 13:00. Each one lasts 1 hour.
- An hour that has already started cannot be booked: `You can't create an appointment on a past date` (400).
- You cannot book an appointment with yourself: `You can't create an appointment with yourself` (400).
- There are only hours from 8:00 to 17:00 (the last one starts at 17:00): `You can only create appointments between 8am and 5pm` (400).
- A provider only has one appointment per hour: `This appointment is already booked` (400).
- The provider receives a notification (saved in MongoDB) for each new appointment.
- The cache of the provider's schedule on that day is cleared for each new appointment.
- The API does not check whether `provider_id` belongs to an existing user.
- If two clients ask for the same hour at the same instant, only one gets it; the other receives the already booked message. What guarantees that is the unique index `AppointmentProviderDate`, in Postgres. If the database already has duplicate hours, the migration fails without deleting anything: resolve the duplicates and run it again.

### Availability and schedule

- For a day, the API returns the 10 hours (8:00 to 17:00). An hour is unavailable if it already has an appointment or if it has passed — `modules/appointments/services/ListProviderDayAvailabilityService.ts`.
- For a month, a day is available if it is not over yet and has fewer than 10 appointments — `modules/appointments/services/ListProviderMonthAvailabilityService.ts`.
- The schedule (`/appointments/me`) only shows the appointments of the logged-in provider on the requested day, with the client's data, and is kept in the cache — `modules/appointments/services/ListProviderAppointmentsService.ts`.

### General

- Each IP can make 5 requests per second. Above that: `Too many requests` (429). Only `/files` is outside the limit — `shared/infra/http/middlewares/rateLimiter.ts`.
- Rule errors answer `{ "status": "error", "message": "..." }` with the code of the error. Unexpected errors answer 500 with `Internal server error`, without details — `shared/infra/http/app.ts`.
- The data sent is not validated (required fields, e-mail format, password length).

## Tests

```bash
yarn test
```

Runs the unit tests and the route tests (`*.spec.ts`) with Jest, `ts-jest` and `supertest`.
It needs no database: the tests use the fake repositories and providers from the `fakes` folders.
The command fails if statements, branches, functions or lines drop below 99% (`jest.config.js`). The full report is in `coverage/lcov-report/index.html`.

Left out of the coverage, because they have no rules to test:

- `src/config/**`: only read environment variables;
- `src/shared/infra/typeorm/*.ts`: only describe the database connections;
- `src/shared/infra/typeorm/migrations/**`: creation of the tables;
- `src/shared/infra/http/server.ts`: only connects to the databases and starts the server;
- `src/**/*.d.ts`: type declarations.

All of that runs for real in the integration tests:

```bash
yarn test:integration
```

This command needs Postgres, MongoDB and Redis running (the ones in `.env`). It creates and uses the `gobarber_test` databases, runs the migrations and deletes the data of those test databases on each run. The development databases are not touched.

## Course notes

Requirements planned in the classes. Not done yet: sending e-mail in the background, confirmation of the new password, list of unread notifications and real-time notifications (Socket.io).

### Password recovery

**Functional requirements**

- The user must be able to recover their password by giving their e-mail;
- The user must receive an e-mail with password recovery instructions;
- The user must be able to reset their password;

**Non-functional requirements**

- Use Mailtrap to test sending in the dev environment;
- Use Amazon SES for sending in production;
- E-mails must be sent in the background (background job);

**Business rules**

- The link sent by e-mail to reset the password must expire in 2h;
- The user has to confirm the new password when resetting it;

### Profile update

**Functional requirements**

- The user must be able to update their name, e-mail and password;

**Business rules**

- The user cannot change their e-mail to one that is already in use;
- To update their password, the user must give the old one;
- To update their password, the user has to confirm the new one;

### Provider dashboard

**Functional requirements**

- The user must be able to list their appointments on a specific day;
- The provider must receive a notification whenever there is a new appointment;
- The provider must be able to see the unread notifications;

**Non-functional requirements**

- The provider's appointments of the day must be stored in the cache;
- The provider's notifications must be stored in MongoDB;
- The provider's notifications must be sent in real time using Socket.io;

**Business rules**

- The list of appointments must only have those of the logged-in provider;

### Booking of services

**Functional requirements**

- The user must be able to list every registered service provider;
- The user must be able to list the days of a month with at least one free hour of a provider;
- The user must be able to list the free hours on a specific day of a provider;
- The user must be able to book a new appointment with a provider;

**Non-functional requirements**

- The list of providers must be stored in the cache;

**Business rules**

- Each appointment must last exactly 1h;
- Appointments must be available between 8:00 and 18:00 (the first at 8:00, the last at 17:00);
- The user cannot book an hour that is already taken;
- The user cannot book an hour that has passed;
- The user cannot book services with themselves;
