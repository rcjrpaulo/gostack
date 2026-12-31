# Arquitetura

A arquitetura de cada `gobarber-*` está no `AGENTS.md` da pasta. Aqui fica o que é comum e o que é dos exercícios.

## Como os projetos conversam

```
gobarber-web (barbeiro) ─┐
                         ├─ HTTP, porta 3333 ─> gobarber-backend ─> Postgres, MongoDB, Redis
gobarber-app (cliente)  ─┘

frontend, mobile ─ HTTP, porta 3333 ─> backend (dados só em memória)
primeiro-projeto-react ─> API pública do GitHub
typescript: sozinho
```

Nenhum projeto importa código de outro. O que une os três do GoBarber é o contrato da API, descrito no README do
`gobarber-backend`. `backend`, `gobarber-backend` e `typescript` usam a mesma porta: suba um por vez ou troque com `PORT`.

## Onde colocar código novo

| Preciso de | Vai em | Exemplo |
| --- | --- | --- |
| Regra de negócio da API | `gobarber-backend/src/modules/<assunto>/services/` | `CreateAppointmentService.ts` |
| Serviço externo na API | `gobarber-backend/src/shared/container/providers/` | `MailProvider/` com Ethereal e SES |
| Busca de dados e regra de uma tela só | hook ao lado da tela | `gobarber-web/src/pages/Dashboard/useDayAppointments.ts` |
| Busca usada por duas telas | `src/hooks/` | `gobarber-app/src/hooks/providers.ts` |
| Moldura visual repetida | `src/components/` | `gobarber-app/src/components/AuthLayout/` |
| Regra comum de lint | `eslint.regras.cjs`, só regra do núcleo do ESLint | `max-lines-per-function` |
| Regra que depende de plugin | `eslint.config.*` do projeto | `naming-convention` no `gobarber-backend` |

## Exercícios

São exemplos de aula e ficam do tamanho que têm. Não crie camadas neles.

- `backend`: `src/app.js` tem tudo (rotas, filtro, validação do id); `src/index.js` só sobe o servidor, para o teste
  importar o `app` sem abrir porta.
- `typescript`: a mesma divisão, com uma rota e uma função tipada.
- `frontend` e `mobile`: uma tela que lista e cria projetos do `backend`.
- `primeiro-projeto-react`: duas páginas (`Dashboard` e `Repository`) e um cliente da API do GitHub.

## Decisões

- **Sem workspaces.** Os apps React Native e os sites usam versões diferentes de React, ESLint e Jest. Com instalações
  separadas, atualizar um não mexe no outro. O custo são nove `yarn.lock`.
- **Regras de lint sem dependência.** `eslint.regras.cjs` não importa nada, por isso funciona com o ESLint 9 dos apps e o
  10 dos demais.
- **Injeção de dependência só no `gobarber-backend`.** Lá ela existe para os testes usarem repositórios em memória. Nos
  sites e apps, hooks e o dublê de `services/api` já resolvem.
- **`ignore` nos efeitos, sem biblioteca de cache.** Resolve a resposta fora de ordem, que era o problema real daqui.

## Referências

- React: [You Might Not Need an Effect](https://react.dev/learn/you-might-not-need-an-effect),
  [Reusing Logic with Custom Hooks](https://react.dev/learn/reusing-logic-with-custom-hooks) e
  [eslint-plugin-react-hooks](https://react.dev/reference/eslint-plugin-react-hooks)
- React Native: [Testing](https://reactnative.dev/docs/testing-overview)
- Testing Library: [prioridade das buscas](https://testing-library.com/docs/queries/about)
- typescript-eslint: [configurações prontas](https://typescript-eslint.io/users/configs) e
  [lint com tipos](https://typescript-eslint.io/getting-started/typed-linting)
- Express: [migração para o 5](https://expressjs.com/en/guide/migrating-5.html),
  [segurança](https://expressjs.com/en/security) e
  [desempenho em produção](https://expressjs.com/en/advanced/best-practice-performance.html)
- TypeORM: [por que migrations](https://typeorm.io/docs/migrations/why) e
  [opções da conexão](https://typeorm.io/docs/data-source/data-source-options)
- Vite: [variáveis de ambiente](https://vite.dev/guide/env-and-mode). Vitest: [cobertura](https://vitest.dev/guide/coverage)
