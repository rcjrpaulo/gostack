# primeiro-projeto-react (GitHub Explorer)

Exercício do GoStack: uma página para procurar repositórios do GitHub, guardar
os que você achou e ver os detalhes e as issues de cada um. Usa a API pública
do GitHub (`https://api.github.com`), sem login.

Feito com React 19, TypeScript 7, Vite 8, React Router 8 e styled-components 6.

## Telas

Prints do projeto rodando localmente.

<img src="docs/prints/busca.png" alt="Busca de repositórios do GitHub" width="800">

| Repositório |
| --- |
| <img src="docs/prints/repositorio.png" alt="Detalhes de um repositório" height="300"> |

## Como rodar

Precisa de Node 24 (ou 22.22 em diante) e Yarn 1.

```bash
yarn             # instala
yarn dev         # abre em modo de desenvolvimento (yarn start faz o mesmo)
yarn build       # confere os tipos e gera a versão final na pasta dist/
yarn preview     # serve a pasta dist/
yarn typecheck   # só confere os tipos
yarn lint        # confere o código com ESLint e Prettier
```

## Regras de negócio

| Regra | Onde está no código |
| --- | --- |
| A busca pede o repositório no formato `autor/nome`. Com o campo vazio, aparece "Digite o autor/nome do repositório." e nada é pedido ao GitHub. | `src/pages/Dashboard/index.tsx` (`handleAddRepository`) |
| A busca pede `GET /repos/<autor/nome>` ao GitHub. Se achar, o repositório entra no fim da lista, o campo é limpo e a mensagem de erro some. | `src/pages/Dashboard/index.tsx` (`handleAddRepository`) |
| Se o GitHub não achar ou der erro, aparece "Erro na busca por esse repositório." e a lista não muda. | `src/pages/Dashboard/index.tsx` (`handleAddRepository`) |
| A lista fica guardada no navegador, na chave `@GithubExplorer:repositories`, e volta quando a página é aberta de novo. | `src/pages/Dashboard/index.tsx` (`useState` e `useEffect`) |
| Cada item da lista mostra foto do dono, nome e descrição, e abre a página `/repository/<autor/nome>`. | `src/pages/Dashboard/index.tsx` |
| A página do repositório pega o `autor/nome` do endereço e pede, ao mesmo tempo, os dados (`GET /repos/<autor/nome>`) e as issues (`GET /repos/<autor/nome>/issues`). | `src/pages/Repository/index.tsx` (`loadData`), `src/routes/index.tsx` |
| Ela mostra foto, nome, descrição e os números de stars, forks e issues abertas. | `src/pages/Repository/index.tsx` |
| Cada issue mostra o título e quem abriu, e abre no GitHub em outra aba. | `src/pages/Repository/index.tsx` |
| O link "Voltar" leva para a busca. | `src/pages/Repository/index.tsx` |
| A API usada é a pública do GitHub, `https://api.github.com`. | `src/services/api.ts` |

## Testes e cobertura

```bash
yarn test         # roda os testes uma vez, com cobertura
yarn coverage     # o mesmo que yarn test
yarn test:watch   # fica rodando enquanto você mexe no código
```

Os testes usam Vitest, jsdom e Testing Library, com a API do GitHub trocada por
um dublê. A cobertura mínima é de 99% em linhas, funções, desvios e comandos:
abaixo disso o `yarn test` falha (limites em `vite.config.ts`). O relatório
completo fica em `coverage/index.html`.

Ficam fora da conta da cobertura, por não serem código do app:

- `src/setupTests.ts`: preparação dos testes.
- `src/**/*.test.{ts,tsx}`: os próprios testes.
- `src/**/*.d.ts`: só declarações de tipos.
