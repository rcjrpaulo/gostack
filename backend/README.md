# backend

Primeiro exercício de Node do GoStack: uma API de projetos feita com Express.
Os projetos ficam só na memória (somem quando o servidor reinicia).

## Como rodar

Precisa do Node 24 e do Yarn 1.

```bash
yarn            # instala as dependências
yarn dev        # sobe em http://localhost:3333 e reinicia a cada mudança
yarn start      # sobe sem reiniciar
```

A porta pode ser trocada com a variável `PORT`.

## Rotas

| Método | Rota            | O que faz                                    |
| ------ | --------------- | -------------------------------------------- |
| GET    | `/projects`     | Lista os projetos (`?title=` filtra)         |
| POST   | `/projects`     | Cria um projeto com `title` e `owner`        |
| PUT    | `/projects/:id` | Troca `title` e `owner` de um projeto        |
| DELETE | `/projects/:id` | Apaga um projeto                             |

## Regras de negócio

Todas estão em `src/app.js`.

- Cada projeto recebe um `id` novo no formato UUID ao ser criado (`POST /projects`).
- A lista pode ser filtrada por um pedaço do título (`GET /projects?title=`). O filtro diferencia maiúsculas de minúsculas. Projetos sem título não entram no resultado do filtro.
- Nas rotas com `:id`, o `id` precisa ser um UUID. Se não for, a resposta é `400` com `Invalid Project ID.` (`validateProjectId`).
- Alterar ou apagar um projeto que não existe responde `400` com `Project not found!`.
- Alterar um projeto troca `title` e `owner` pelo que foi enviado e mantém o `id`.
- Apagar um projeto responde `204` sem conteúdo.
- Não há validação de campos: um projeto pode ser criado sem `title` e sem `owner`.
- Toda requisição é medida e aparece no terminal com o método e a URL (`logRequest`).
- A API aceita chamadas de qualquer origem (CORS liberado).

## Testes

```bash
yarn test    # com cobertura
yarn lint    # ESLint + Prettier
```

Os testes ficam em `src/app.test.js` e usam o test runner do próprio Node com o `supertest`.
A cobertura é medida pelo `c8` e o comando falha se statements, branches, functions ou lines ficarem abaixo de 99% (configuração em `package.json`, chave `c8`).

Fica fora da cobertura só o `src/index.js`, que apenas sobe o servidor.
