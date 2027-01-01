# gobarber-web

GoBarber's site (GoStack), used by the barber: they log in, see the
appointments of each day and take care of their own profile. It talks to the
API of `gobarber-backend/` in this same repository, at `http://localhost:3333`.

Made with React 19, TypeScript 7, Vite 8, React Router 8, styled-components 6,
Unform, Yup, react-day-picker 10, react-spring 10 and date-fns 4.

## Screens

Screenshots of the project running locally, with fictional data.

<img src="docs/screenshots/schedule.png" alt="Appointments of the day, with the calendar" width="800">

| Login | Sign-up | Profile |
| --- | --- | --- |
| <img src="docs/screenshots/login.png" alt="Login screen" height="300"> | <img src="docs/screenshots/sign-up.png" alt="Sign-up screen" height="300"> | <img src="docs/screenshots/profile.png" alt="Editing the barber's profile" height="300"> |

## How to run

It needs Node 24 (or 22.22 onwards) and Yarn 1.

```bash
yarn             # installs
yarn dev         # opens in development mode (yarn start does the same)
yarn build       # checks the types and generates the final version in the dist/ folder
yarn preview     # serves the dist/ folder
yarn typecheck   # only checks the types
yarn lint        # checks the code with ESLint and Prettier
```

To log in and see data, the API in `gobarber-backend/` has to be running on port
3333.

## Architecture in a few lines

- Each page has its own folder, with the hooks and components only it uses. Example: in `src/pages/Dashboard`, the hooks
  fetch the schedule and apply the rules, the components draw and `index.tsx` puts them together.
- Session and toasts are contexts (`src/hooks`), and there is a single HTTP client (`src/services/api.ts`).

Details in [`AGENTS.md`](AGENTS.md).

## Business rules

### Login and session

| Rule | Where it is in the code |
| --- | --- |
| Logging in sends e-mail and password to the API (`POST /sessions`). The API returns the token and the user's data. | `src/hooks/auth.tsx` (`signIn`) |
| The token and the user are kept in the browser (`@GoBarber:token` and `@GoBarber:user`). When the site is opened again, the session comes back by itself, but only if both are stored. | `src/hooks/auth.tsx` (`useState`) |
| With a session, every API request carries the token (`Authorization: Bearer <token>`). | `src/hooks/auth.tsx` (`signIn`, `useState`) |
| Logging out deletes the token and the user from the browser and stops sending the token in the requests. | `src/hooks/auth.tsx` (`signOut`) |
| When the profile changes, the user's data is replaced on the screen and in the browser; the token stays the same. | `src/hooks/auth.tsx` (`updateUser`) |
| `useAuth` and `useToast` only work inside their providers; outside them they throw an error. | `src/hooks/auth.tsx`, `src/hooks/toast.tsx` |

### Pages and who can open them

| Rule | Where it is in the code |
| --- | --- |
| Open pages: `/` (log in), `/signup` (sign-up), `/forgot-password` and `/reset-password`. Closed pages: `/dashboard` and `/profile`. | `src/routes/index.tsx` |
| Whoever is not logged in and tries to open a closed page goes to `/`. | `src/routes/Route.tsx` |
| Whoever is logged in and tries to open an open page goes to `/dashboard`. | `src/routes/Route.tsx` |

### Forms

In all of them: errors show up on the field itself (red border and a balloon with
the message) and nothing is sent to the API while there is an error.

| Rule | Where it is in the code |
| --- | --- |
| Log in: e-mail required and in a valid format; password required. If the API refuses, the "Erro na autenticação" toast shows up. If it works, it opens `/dashboard`. | `src/pages/SignIn/index.tsx` |
| Sign-up: name required; e-mail required and valid; password with 6 characters or more. Sends `POST /users`. If it works, it goes to `/` and shows "Cadastro efetuado."; if the API refuses, it stays on the form and shows "Erro ao se cadastrar.". | `src/pages/SignUp/index.tsx` |
| Forgot password: e-mail required and valid. Sends `POST /password/forgot` with just the e-mail. While it waits, the button is locked with "Carregando...". Shows a success or error toast. | `src/pages/ForgotPassword/index.tsx` |
| New password: password required and confirmation equal to the password. Sends `POST /password/reset` with the password, the confirmation and the `token` that came in the address (`?token=`). If it works, it goes to `/`; if not, it shows "Erro ao redefinir senha". | `src/pages/ResetPassword/index.tsx` |
| Profile: name required; e-mail required and valid. If the current password is filled in, the new password and the confirmation become required. The confirmation has to be equal to the new password. Sends `PUT /profile`, updates the user, shows "Perfil atualizado." and goes back to the start. | `src/pages/Profile/index.tsx` (`handleSubmit`), `src/pages/Profile/schema.ts` |
| Profile photo: when an image is chosen, it is sent right away (`PATCH /users/avatar`, field `avatar`), the new photo shows up and so does the "Avatar atualizado" toast. | `src/pages/Profile/AvatarField.tsx` (`handleAvatarChange`) |
| Validation errors become one message per field. | `src/utils/getValidationErrors.ts` |

### Schedule (dashboard)

| Rule | Where it is in the code |
| --- | --- |
| The schedule opens on today. | `src/pages/Dashboard/index.tsx` (`selectedDate`) |
| The appointments of the chosen day come from `GET /appointments/me` (year, month and day) and are requested again when the day changes. | `src/pages/Dashboard/useDayAppointments.ts` |
| An appointment before noon shows up under "Manhã"; from noon onwards, under "Tarde". | `src/pages/Dashboard/useDayAppointments.ts` (`isMorning`) |
| "Agendamento a seguir" only shows up when the chosen day is today, and shows the first appointment after the current time. | `src/pages/Dashboard/index.tsx` and `src/pages/Dashboard/useDayAppointments.ts` (`nextAppointment`) |
| The text "Hoje" only shows up when the chosen day is today. The date and the day of the week are shown in Portuguese. | `src/pages/Dashboard/index.tsx` |
| The free days of the month come from `GET /providers/<user id>/month-availability` (year and month) and are requested again when the month changes. | `src/pages/Dashboard/useUnavailableDays.ts` |
| In the calendar, Saturday and Sunday are always blocked, and so are the days the API says have no free hours. | `src/pages/Dashboard/AppointmentsCalendar.tsx` (`disabled`), `src/pages/Dashboard/useUnavailableDays.ts` |
| Only a day from Monday to Friday that is not blocked can be chosen. | `src/pages/Dashboard/AppointmentsCalendar.tsx` (`handleDayClick`) |
| It is not possible to go back to a month before the current one. | `src/pages/Dashboard/AppointmentsCalendar.tsx` (`startMonth`) |
| The user's name leads to the profile and the power button logs out. | `src/pages/Dashboard/DashboardHeader.tsx` |

### Toasts and components

| Rule | Where it is in the code |
| --- | --- |
| A toast can be success (green), error (red) or info (blue). Without a type, it is info. | `src/components/ToastContainer/Toast/styles.ts` |
| Each toast disappears by itself after 4.5 seconds, or earlier if the user clicks the close button. | `src/components/ToastContainer/Toast/index.tsx` |
| Several toasts are stacked, in the order they arrived. | `src/hooks/toast.tsx` |
| The field is orange while focused, keeps the icon orange if it has text and turns red, with the message balloon, when it has an error. | `src/components/Input/index.tsx`, `src/components/Input/styles.ts` |
| A loading button shows "Carregando..." and cannot be clicked. | `src/components/Button/index.tsx` |
| The API is at `http://localhost:3333`. | `src/services/api.ts` |

## Tests and coverage

```bash
yarn test         # runs the tests once, with coverage
yarn coverage     # same as yarn test
yarn test:watch   # keeps running while you change the code
```

The tests use Vitest, jsdom and Testing Library, with the API replaced by a mock.
The minimum coverage is 99% in lines, functions, branches and statements: below
that, `yarn test` fails (thresholds in `vite.config.ts`). The full report is in
`coverage/index.html`.

Left out of the coverage, because they are not app code:

- `src/setupTests.ts`: test setup.
- `src/testUtils.tsx` and `src/services/__mocks__/`: helpers and mock used only by the tests.
- `src/**/*.test.{ts,tsx}`: the tests themselves.
- `src/**/*.d.ts`: type declarations only.

## Note about Unform

Unform (`@unform/core` and `@unform/web`) is at the latest version that exists,
2.1.6, from 2021. It works with React 19, but the types that come in the package
do not compile with the React 19 types. That is why `src/@types/unform-web.d.ts`
replaces only the typing of `Form` (wired through `paths`, in `tsconfig.json`).
