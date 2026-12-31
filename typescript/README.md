# typescript

Exercício de introdução ao TypeScript do GoStack: um servidor Express com uma rota e uma função tipada.

## Como rodar

Precisa do Node 24 e do Yarn 1.

```bash
yarn            # instala as dependências
yarn dev        # compila e sobe em http://localhost:3333 a cada mudança
yarn build      # compila para a pasta dist
yarn start      # roda o que foi compilado
yarn typecheck  # só confere os tipos
yarn lint       # ESLint + Prettier
```

A porta pode ser trocada com a variável `PORT`.

## Regras de negócio

- `GET /` responde `Hello World` (`src/routes.ts`, função `helloWorld`). Antes de responder, a rota monta um usuário de exemplo com `createUser`; esse usuário não é salvo nem devolvido.
- `createUser` devolve um objeto com `name`, `email`, `password` e `techs` (`src/services/CreateUser.service.ts`).
- O `name` é opcional. Sem ele, o usuário fica com o nome vazio (`''`).
- Cada item de `techs` pode ser um texto ou um objeto com `title` e `experience`. Essa regra é garantida pelos tipos, na compilação.

## Testes

```bash
yarn test
```

Os testes ficam ao lado do código (`*.spec.ts`) e usam Jest com `@swc/jest` e `supertest`.
O comando falha se statements, branches, functions ou lines ficarem abaixo de 99% (`jest.config.js`).

Fica fora da cobertura só o `src/index.ts`, que apenas sobe o servidor.
