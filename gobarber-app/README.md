# gobarber-app

GoBarber's mobile app, from the GoStack bootcamp. The client logs in, chooses a hairdresser and books an appointment.

- React Native 0.89 (TypeScript), React 19, React Navigation 7, styled-components 6, Unform, Yup, axios.
- The API is the `../gobarber-backend` exercise, on port 3333.

## Screens

Screenshots of the app running on the Android emulator, with fictional data.

| Login | Sign-up | Hairdressers | Booking | Done |
| --- | --- | --- | --- | --- |
| <img src="docs/screenshots/login.png" alt="Login screen" height="420"> | <img src="docs/screenshots/sign-up.png" alt="Sign-up screen" height="420"> | <img src="docs/screenshots/dashboard.png" alt="List of hairdressers" height="420"> | <img src="docs/screenshots/book.png" alt="Choosing the date and the hour" height="420"> | <img src="docs/screenshots/created.png" alt="Appointment booked" height="420"> |

## How to run

It needs Node 24 (`.nvmrc`; on Node 22 the tests hang) and Yarn 1.

```sh
yarn                 # installs the dependencies
yarn start           # starts Metro
yarn android         # opens on the Android emulator or device
yarn ios             # opens on the iOS simulator (first: install the pods in the ios folder)
```

The API address is hardcoded in `src/services/api.ts` (`http://192.168.100.94:3333`). Replace it with the IP of the computer running the API.

The Roboto Slab fonts are in `assets/fonts`. If you change the fonts, run `npx react-native-asset` to copy them to Android and iOS.

## Architecture in a few lines

- Each screen has its own folder, with the hook and the components only it uses (see `src/pages/CreateAppointment`).
- Two navigation stacks, logged in and logged out. The session lives in a context (`src/hooks/auth.tsx`).

Details in [`AGENTS.md`](AGENTS.md).

## Business rules

### Session (`src/hooks/auth.tsx`)

1. **Log in.** `signIn` sends e-mail and password to `POST /sessions`. The API returns the token and the user.
2. **Session kept on the device.** The token and the user are stored in AsyncStorage, under the `@GoBarber:token` and `@GoBarber:user` keys.
3. **Token on every call.** After logging in, every API call carries the `Authorization: Bearer <token>` header.
4. **Opening the app already logged in.** On opening, the app reads AsyncStorage. If it finds the token and the user, the person starts logged in. If either is missing, they start logged out.
5. **Log out.** `signOut` deletes both keys and the person goes back to the login.
6. **Only inside `AuthProvider`.** `useAuth` outside `AuthProvider` throws an error.

### Navigation (`src/routes`)

7. **Loading.** While the app reads AsyncStorage, it only shows a loading indicator (`routes/index.tsx`).
8. **Without a user:** login and sign-up screens (`auth.routes.tsx`).
9. **With a user:** dashboard, new appointment, appointment created and profile (`app.routes.tsx`).

### Login (`src/pages/SignIn`)

10. The e-mail is required and has to be in e-mail format. The password is required.
11. An invalid field gets a red border and nothing is sent to the API (`getValidationErrors` + `Input`).
12. If the API refuses, the "Erro na autenticação" alert shows up.
13. On the keyboard, "next" on the e-mail leads to the password, and "send" on the password logs in.
14. "Esqueci minha senha" does nothing yet.

### Sign-up (`src/pages/SignUp`)

15. The name is required. The e-mail is required and has to be in e-mail format. The password needs at least 6 characters.
16. With everything valid, it sends name, e-mail and password to `POST /users`.
17. If the API accepts, the "Cadastro realizado com sucesso." alert shows up and the app goes back to the login.
18. If the API refuses, only the "Error ao se cadastrar." alert shows up and the person stays on the sign-up.

### Dashboard (`src/pages/Dashboard`)

19. Shows the name and the photo of the logged-in user.
20. Lists the hairdressers from `GET /providers` (`src/hooks/providers.ts`). The text "Segunda à Sexta, 8h às 18h" is fixed on the screen.
21. Tapping a hairdresser opens the booking with them already chosen.
22. Tapping the photo opens the profile (the screen is still empty). "Logout" logs out.

### New appointment (`src/pages/CreateAppointment`)

23. Shows every hairdresser. The chosen one turns orange and can be changed.
24. Fetches the hours from `GET /providers/:id/day-availability`, with year, month and day. It starts on today. It fetches again when the hairdresser or the date changes (`useDayAvailability.ts`).
25. Hours before 12:00 go under "Manhã". The others go under "Tarde" (`useDayAvailability.ts`).
26. A booked hour is dimmed and cannot be chosen.
27. "Selecionar data" opens and closes the calendar. On Android the calendar closes by itself when the date is chosen (`DateField.tsx`).
28. "Agendar" sends `POST /appointments` with the hairdresser and the date at the chosen hour, with the minutes set to zero.
29. If the API accepts, the appointment created screen opens. If it refuses, the "Erro ao criar agendamento" alert shows up.
30. The app does not force an hour to be chosen. Without a choice, it sends 00:00 and it is the API that refuses.

### Appointment created (`src/pages/AppointmentCreated`)

31. Shows the booked date written out, in Portuguese. Example: "segunda-feira, dia 04 de janeiro de 2027 às 15:00h".
32. "Ok" goes back to the dashboard and clears the screen history. The back button does not return to the appointment.

## Tests

```sh
yarn test        # runs the tests and measures the coverage
yarn lint            # ESLint + Prettier
yarn bundle:android  # proves that Metro resolves every module (does not generate an APK)
yarn typecheck
```

`yarn test` fails if the coverage of `src/` drops below 99% in lines, functions, branches or statements (`coverageThreshold` in `jest.config.js`).

The tests are in `__tests__`. They open the whole app with `@testing-library/react-native`, with the real navigation, forms and styles. These are fake:

- the API: `__tests__/helpers/api.ts` answers in place of the server;
- AsyncStorage: keeps the data in memory;
- the native parts that only exist on the device: safe area of the screen, `RectButton` and calendar (`jest.setup.js`).

Left out of the coverage, because they are not app logic:

| File | Reason |
| --- | --- |
| `src/@types/*.d.ts` | Type declarations only. |
| `index.js` | Only registers the app in React Native. |
| `babel.config.js`, `metro.config.js`, `jest.config.js`, `jest.setup.js`, `jest.setupAfterEnv.js`, `eslint.config.js`, `react-native.config.js` | Configuration. |
| `android/`, `ios/` | Native projects generated by the template. |
