# gobarber-web

The barber's site in React 19 and Vite. General rules in [`../AGENTS.md`](../AGENTS.md); business rules, with the file of
each one, in the [`README.md`](README.md).

## Folders

```
src/pages/<Page>/       index.tsx builds the screen; styles.ts; hooks and components only it uses sit next to it
src/components/         components used by more than one page (Button, Input, Tooltip, ToastContainer)
src/hooks/              contexts of the whole site: session (auth) and toasts (toast)
src/routes/             open and closed pages (Route.tsx decides the redirect)
src/services/api.ts     the only axios; __mocks__/api.ts is the mock for the tests
src/utils/              pure functions
```

A page imports components, hooks and services. The opposite does not happen.

## The example to follow: `pages/Dashboard`

- `useDayAppointments.ts` and `useUnavailableDays.ts` fetch the data and apply the rules (morning, afternoon, next
  appointment, blocked days).
- `AppointmentsCalendar.tsx`, `AppointmentsSection.tsx` and `DashboardHeader.tsx` draw.
- `index.tsx` only keeps the chosen day and puts the parts together.

## Rules of this project

- An effect that fetches data and can run again uses the `ignore` variable in the cleanup, as in `useDayAppointments.ts`.
  Without it, the late answer of one day overwrites that of the current one.
- What can be computed from the state does not become state.
- Form: Unform, a Yup schema and `getValidationErrors`. The error shows up on the field and nothing is sent.
- A function in a context is declared as a property (`signOut: () => void`), because it is used on its own after
  `useAuth()`.
- A style-only property in styled-components takes a `$` (`$isErrored`), so it does not end up in the HTML.
- `src/@types/unform-web.d.ts` fixes the Unform types for React 19. Read the end of the README before touching it.

## Tests

`*.test.tsx` next to the code. The pattern is to open the whole site at an address with `renderApp('/dashboard')`
(`testUtils.tsx`), with `vi.mock('../../services/api')`, and check what the person sees.
