# gobarber-app

The client's app in React Native 0.89 (no Expo). General rules in [`../AGENTS.md`](../AGENTS.md); business rules in the
[`README.md`](README.md).

## Folders

```
src/pages/<Screen>/     index.tsx builds the screen; styles.ts; hooks and components only it uses sit next to it
src/components/         used by more than one screen (AuthLayout, Button, Input)
src/hooks/              session (auth.tsx) and list of hairdressers (providers.ts)
src/routes/             logged-out stack, logged-in stack and the choice between the two
src/@types/             parameters of each route (navigation.d.ts)
__tests__/              tests and, in helpers/, the fake API and device
android/ ios/           native projects from the template: only change them for a native need
```

## The example to follow: `pages/CreateAppointment`

`useDayAvailability.ts` fetches the hours and splits them into morning and afternoon. `ProviderPicker`, `DateField` and
`HoursSection` draw. `index.tsx` keeps the choices and sends the appointment.

## Rules of this project

- An effect that fetches data and can run again uses the `ignore` variable in the cleanup, as in `useDayAvailability.ts`.
- A new route goes into `src/@types/navigation.d.ts`, otherwise `navigate` does not compile.
- The space for the status bar and the bottom bar comes from `useSafeAreaInsets`, never from a fixed number.
- A button is a `RectButton` from gesture-handler. In the tests it becomes a `Pressable` (`jest.setup.js`).
- The API address is the local network IP, hardcoded in `src/services/api.ts`.
- A library with native code requires a new build of the app and, almost always, a mock in `jest.setup.js`.

## Checking

- Node 24 (`.nvmrc`): on 22 Jest hangs.
- `yarn lint && yarn typecheck && yarn test && yarn bundle:android`. The last one proves that Metro resolves the modules.
- None of that opens the app. A visual or native change is only checked on a device or emulator.
