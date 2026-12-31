# GoStack

[![CI](https://github.com/rcjrpaulo/gostack/actions/workflows/ci.yml/badge.svg)](https://github.com/rcjrpaulo/gostack/actions/workflows/ci.yml)

Projetos do bootcamp GoStack, da Rocketseat: feitos em 2020 e atualizados em dezembro de 2026. São **projetos de estudo**.
O principal é o **GoBarber**, um sistema de agendamento de barbearia completo: API, site do barbeiro e app do cliente.

## Telas

Prints dos projetos rodando na minha máquina, com dados fictícios. Há mais no README de cada pasta.

<a href="gobarber-web"><img src="gobarber-web/docs/prints/agenda.png" alt="GoBarber: horários marcados no dia, com o calendário" width="800"></a>

| GoBarber web: login | GitHub Explorer |
| --- | --- |
| <a href="gobarber-web"><img src="gobarber-web/docs/prints/login.png" alt="GoBarber: tela de login" height="300"></a> | <a href="primeiro-projeto-react"><img src="primeiro-projeto-react/docs/prints/busca.png" alt="GitHub Explorer: busca de repositórios" height="300"></a> |

| GoBarber app: login | Cabeleireiros | Agendamento | App de exercício |
| --- | --- | --- | --- |
| <a href="gobarber-app"><img src="gobarber-app/docs/prints/login.png" alt="App GoBarber: login" height="420"></a> | <a href="gobarber-app"><img src="gobarber-app/docs/prints/painel.png" alt="App GoBarber: lista de cabeleireiros" height="420"></a> | <a href="gobarber-app"><img src="gobarber-app/docs/prints/agendar.png" alt="App GoBarber: escolha do horário" height="420"></a> | <a href="mobile"><img src="mobile/docs/prints/lista.png" alt="App de exercício: lista de projetos" height="420"></a> |

## GoBarber (projeto principal)

| Pasta | O que é | Stack |
| --- | --- | --- |
| [`gobarber-backend`](gobarber-backend) | API de agendamento | Node 24, TypeScript, Express 5, TypeORM, Postgres, MongoDB, Redis |
| [`gobarber-web`](gobarber-web) | Site usado pelo barbeiro | React 19, TypeScript, Vite 8, styled-components |
| [`gobarber-app`](gobarber-app) | App usado pelo cliente | React Native 0.89, TypeScript, React Navigation 7 |

O que vale a pena olhar:

- **Regras isoladas na API.** Cada caso de uso é uma classe que só conhece interfaces
  ([`CreateAppointmentService`](gobarber-backend/src/modules/appointments/services/CreateAppointmentService.ts)). Os testes
  de unidade usam repositórios em memória, e um teste à parte usa Postgres, MongoDB e Redis de verdade.
- **Telas separadas da busca de dados.** Hooks pequenos fazem os pedidos e aplicam as regras
  ([`useDayAppointments`](gobarber-web/src/pages/Dashboard/useDayAppointments.ts),
  [`useDayAvailability`](gobarber-app/src/pages/CreateAppointment/useDayAvailability.ts)) e descartam a resposta que chega
  fora de ordem.
- **Testes pelo que a pessoa vê.** O site e o app são abertos inteiros no teste, com só a API trocada.
- **Regras de negócio escritas.** O README de cada projeto lista as regras e o arquivo onde cada uma está, inclusive as
  limitações conhecidas.

## Exercícios

Pequenos de propósito: são as primeiras aulas.

| Pasta | O que é |
| --- | --- |
| [`backend`](backend) | API de projetos em Express |
| [`frontend`](frontend) | Página React que lista e cria projetos |
| [`mobile`](mobile) | App React Native que lista e cria projetos |
| [`typescript`](typescript) | Introdução ao TypeScript com Express |
| [`primeiro-projeto-react`](primeiro-projeto-react) | Busca de repositórios do GitHub em React |

## Como rodar

Precisa de Node 24 e Yarn 1. Para o GoBarber, também do Docker.
O `nvm` separa os programas globais por versão do Node: se `yarn` não for encontrado no Node 24, rode `corepack enable`
(ou `npm install -g yarn`). Os hooks de commit e push também usam o Yarn.

```bash
yarn && yarn instalar              # ferramentas da raiz e dependências dos oito projetos

cd gobarber-backend
cp .env.example .env               # preencha APP_SECRET e POSTGRES_PASS
docker compose up -d --wait        # Postgres, MongoDB e Redis
yarn migration:run && yarn dev:server

cd ../gobarber-web                 # em outro terminal
yarn dev
```

Para um projeto só, entre na pasta, rode `yarn` e siga o README dela.

## Desenvolvimento

```bash
yarn lint             # ESLint nos oito projetos (yarn lint:fix corrige)
yarn format:check     # Prettier (yarn format corrige)
yarn typecheck        # projetos em TypeScript
yarn test             # falha se a cobertura ficar abaixo de 99%
yarn build            # build das APIs e dos sites; nos apps, o pacote JavaScript do Android
yarn verificar        # tudo isso de uma vez

yarn projetos test --so=gobarber-web,gobarber-app    # só alguns projetos
```

O `yarn` da raiz liga os hooks: formatação e lint no commit, mensagem em Conventional Commits, lint e cobertura no push.

Cada projeto tem as próprias dependências, sem workspaces, para que atualizar um site não mexa nos apps. As outras decisões
estão em [`docs/agents/architecture.md`](docs/agents/architecture.md), e as regras para contribuir, com ou sem um agente de
IA, em [`AGENTS.md`](AGENTS.md).
