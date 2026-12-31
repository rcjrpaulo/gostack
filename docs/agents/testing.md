# Testes

## Níveis

| Nível | Onde | O que é de mentira |
| --- | --- | --- |
| Unidade | `gobarber-backend/src/**/*.spec.ts` | Repositórios e providers (`fakes/`) |
| Rotas | `gobarber-backend/src/shared/infra/http/app.spec.ts` | Os mesmos fakes, atrás do Express de verdade |
| Integração | `gobarber-backend/src/shared/infra/http/app.integration.ts` | Só o envio de e-mail |
| Tela | `*.test.tsx` nos sites e `__tests__/` nos apps | A API e, nos apps, as partes nativas |
| Ferramentas | `scripts/projetos.test.mjs` | Nada |

Não há teste de ponta a ponta automático em navegador ou aparelho.

## Comandos

```bash
yarn test                                    # raiz: ferramentas e os oito projetos
yarn projetos test --so=gobarber-web         # um projeto
cd gobarber-web && npx vitest run src/pages/Dashboard     # um arquivo (Vitest)
cd gobarber-app && npx jest CreateAppointment --coverage=false   # um arquivo (Jest)
```

Integração, no `gobarber-backend`, com `APP_SECRET` e `POSTGRES_PASS` no `.env`:

```bash
docker compose up -d --wait
yarn test:integration
```

Porta ocupada? `POSTGRES_PORT`, `MONGO_PORT` e `REDIS_PORT` valem para o Compose e para os testes.

## Convenções

- O teste descreve o que a pessoa vê ou o que a API responde. Nada de verificar estado interno de componente.
- Nas telas, abra a aplicação inteira: `renderApp('/endereco')` no `gobarber-web`, `openApp()` no `gobarber-app`.
- Busque por papel ou texto (`getByRole`, `getByText`). `testID` só para o que o aparelho desenha, como o calendário.
- Regra de data fixa o relógio (`vi.setSystemTime`, `jest.useFakeTimers({ now })`, `Date.now` nos services). Teste que
  depende do dia de hoje quebra sozinho.
- Resposta fora de ordem se testa segurando a promessa: veja "ignores a late answer" no `Dashboard` e no
  `CreateAppointment`.
- Novo repositório ou provider na API: o fake segue a mesma interface, e a implementação de verdade ganha cobertura na
  integração.

## Cobertura

99% em linhas, funções, ramos e comandos nos oito projetos. Abaixo disso `yarn test` falha.

| Projeto | Onde está o limite |
| --- | --- |
| `backend` | `c8` no `package.json` |
| `frontend`, `primeiro-projeto-react`, `gobarber-web` | `thresholds` no `vite.config` |
| `mobile`, `typescript`, `gobarber-backend`, `gobarber-app` | `coverageThreshold` no `jest.config.js` |

Fica de fora só o que não tem regra: ponto de entrada, configuração, migrations e declaração de tipos. Cada README lista
os arquivos e o motivo.
