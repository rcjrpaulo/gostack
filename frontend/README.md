# frontend

Primeiro exercício de React do GoStack: uma página que lista projetos e cria
projetos novos. Ela conversa com a API do exercício `backend/` desta mesma
pasta, em `http://localhost:3333`.

Feito com React 19 e Vite 8 (JavaScript).

## Tela

Prints do projeto rodando localmente, com dados fictícios.

<img src="docs/prints/lista.png" alt="Lista de projetos com o botão de adicionar" width="800">

## Como rodar

Precisa de Node 24 (ou 22.22 em diante) e Yarn 1.

```bash
yarn            # instala
yarn dev        # abre em modo de desenvolvimento
yarn build      # gera a versão final na pasta dist/
yarn preview    # serve a pasta dist/
yarn lint       # confere o código com ESLint e Prettier
```

Para a lista aparecer, a API do `backend/` precisa estar no ar na porta 3333.

## Regras de negócio

| Regra | Onde está no código |
| --- | --- |
| Ao abrir, a página busca os projetos na API (`GET /projects`) e mostra o título de cada um. | `src/App.jsx` (`loadProjects`) |
| O botão "Adicionar Projeto" cria um projeto na API (`POST /projects`) com o título `Project <hora atual em milissegundos>` e o dono `Guilherme Peixoto`. | `src/App.jsx` (`handleAddProject`) |
| O projeto criado entra no fim da lista, com os dados que a API devolveu, sem buscar a lista de novo. | `src/App.jsx` (`handleAddProject`) |
| A página tem dois cabeçalhos: "Homepage", com um menu de três itens, e "Projects", sem menu. | `src/App.jsx` |
| O cabeçalho mostra o título e, embaixo dele, o que for colocado dentro dele. | `src/components/Header.jsx` |
| A API fica em `http://localhost:3333`. | `src/services/api.js` |

## Testes e cobertura

```bash
yarn test         # roda os testes uma vez, com cobertura
yarn coverage     # o mesmo que yarn test
yarn test:watch   # fica rodando enquanto você mexe no código
```

Os testes usam Vitest, jsdom e Testing Library, com a API trocada por um dublê.
A cobertura mínima é de 99% em linhas, funções, desvios e comandos: abaixo
disso o `yarn test` falha (limites em `vite.config.js`). O relatório completo
fica em `coverage/index.html`.

Ficam fora da conta da cobertura, por não serem código do app:

- `src/setupTests.js`: preparação dos testes.
- `src/**/*.test.{js,jsx}`: os próprios testes.
