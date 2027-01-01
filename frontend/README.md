# frontend

First React exercise of GoStack: a page that lists projects and creates new
ones. It talks to the API of the `backend/` exercise in this same repository, at
`http://localhost:3333`.

Made with React 19 and Vite 8 (JavaScript).

## Screen

Screenshot of the project running locally, with fictional data.

<img src="docs/screenshots/list.png" alt="List of projects with the add button" width="800">

## How to run

It needs Node 24 (or 22.22 onwards) and Yarn 1.

```bash
yarn            # installs
yarn dev        # opens in development mode
yarn build      # generates the final version in the dist/ folder
yarn preview    # serves the dist/ folder
yarn lint       # checks the code with ESLint and Prettier
```

For the list to show up, the API in `backend/` has to be running on port 3333.

## Business rules

| Rule | Where it is in the code |
| --- | --- |
| On opening, the page fetches the projects from the API (`GET /projects`) and shows the title of each one. | `src/App.jsx` (`loadProjects`) |
| The "Adicionar Projeto" button creates a project on the API (`POST /projects`) with the title `Project <current time in milliseconds>` and the owner `Guilherme Peixoto`. | `src/App.jsx` (`handleAddProject`) |
| The created project goes to the end of the list, with the data the API returned, without fetching the list again. | `src/App.jsx` (`handleAddProject`) |
| The page has two headers: "Homepage", with a three-item menu, and "Projects", without a menu. | `src/App.jsx` |
| The header shows the title and, below it, whatever is placed inside it. | `src/components/Header.jsx` |
| The API is at `http://localhost:3333`. | `src/services/api.js` |

## Tests and coverage

```bash
yarn test         # runs the tests once, with coverage
yarn coverage     # same as yarn test
yarn test:watch   # keeps running while you change the code
```

The tests use Vitest, jsdom and Testing Library, with the API replaced by a mock.
The minimum coverage is 99% in lines, functions, branches and statements: below
that, `yarn test` fails (thresholds in `vite.config.js`). The full report is in
`coverage/index.html`.

Left out of the coverage, because they are not app code:

- `src/setupTests.js`: test setup.
- `src/**/*.test.{js,jsx}`: the tests themselves.
