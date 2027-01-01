# first-react-project (GitHub Explorer)

GoStack exercise: a page to search for GitHub repositories, keep the ones you
found and see the details and the issues of each one. It uses the public GitHub
API (`https://api.github.com`), with no login.

Made with React 19, TypeScript 7, Vite 8, React Router 8 and styled-components 6.

## Screens

Screenshots of the project running locally.

<img src="docs/screenshots/search.png" alt="GitHub repository search" width="800">

| Repository |
| --- |
| <img src="docs/screenshots/repository.png" alt="Details of a repository" height="300"> |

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

## Business rules

| Rule | Where it is in the code |
| --- | --- |
| The search asks for the repository in the `author/name` format. With an empty field, "Digite o autor/nome do repositório." shows up and nothing is requested from GitHub. | `src/pages/Dashboard/index.tsx` (`handleAddRepository`) |
| The search requests `GET /repos/<author/name>` from GitHub. If it is found, the repository goes to the end of the list, the field is cleared and the error message disappears. | `src/pages/Dashboard/index.tsx` (`handleAddRepository`) |
| If GitHub does not find it or returns an error, "Erro na busca por esse repositório." shows up and the list does not change. | `src/pages/Dashboard/index.tsx` (`handleAddRepository`) |
| The list is kept in the browser, under the `@GithubExplorer:repositories` key, and comes back when the page is opened again. | `src/pages/Dashboard/index.tsx` (`useState` and `useEffect`) |
| Each item of the list shows the owner's photo, the name and the description, and opens the `/repository/<author/name>` page. | `src/pages/Dashboard/index.tsx` |
| The repository page takes the `author/name` from the address and requests, at the same time, the data (`GET /repos/<author/name>`) and the issues (`GET /repos/<author/name>/issues`). | `src/pages/Repository/index.tsx` (`loadData`), `src/routes/index.tsx` |
| It shows the photo, the name, the description and the numbers of stars, forks and open issues. | `src/pages/Repository/index.tsx` |
| Each issue shows its title and who opened it, and opens on GitHub in another tab. | `src/pages/Repository/index.tsx` |
| The "Voltar" link leads to the search. | `src/pages/Repository/index.tsx` |
| The API in use is the public GitHub one, `https://api.github.com`. | `src/services/api.ts` |

## Tests and coverage

```bash
yarn test         # runs the tests once, with coverage
yarn coverage     # same as yarn test
yarn test:watch   # keeps running while you change the code
```

The tests use Vitest, jsdom and Testing Library, with the GitHub API replaced by
a mock. The minimum coverage is 99% in lines, functions, branches and
statements: below that, `yarn test` fails (thresholds in `vite.config.ts`). The
full report is in `coverage/index.html`.

Left out of the coverage, because they are not app code:

- `src/setupTests.ts`: test setup.
- `src/**/*.test.{ts,tsx}`: the tests themselves.
- `src/**/*.d.ts`: type declarations only.
