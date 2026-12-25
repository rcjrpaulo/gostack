# gostack-rocketseat

Projetos feitos durante o bootcamp GoStack, da Rocketseat, em 2020 e atualizados em dezembro de 2026.

Cada pasta é um projeto independente, com suas próprias dependências e um README com as regras de negócio e o passo a passo para rodar.

## GoBarber (projeto principal)

| Pasta | O que é |
| --- | --- |
| [`gobarber-backend`](gobarber-backend) | API de agendamento com prestadores de serviço (Express, TypeORM, Postgres, MongoDB e Redis) |
| [`gobarber-web`](gobarber-web) | Site usado pelo barbeiro (React e Vite) |
| [`gobarber-app`](gobarber-app) | App usado pelo cliente (React Native) |

## Exercícios

| Pasta | O que é |
| --- | --- |
| [`backend`](backend) | API de projetos em Express |
| [`frontend`](frontend) | Página React que lista e cria projetos |
| [`mobile`](mobile) | App React Native que lista e cria projetos |
| [`typescript`](typescript) | Introdução ao TypeScript com Express |
| [`primeiro-projeto-react`](primeiro-projeto-react) | Busca de repositórios do GitHub em React |

## Testes

Em cada pasta, depois de `yarn install`:

```bash
yarn test
```

O comando falha se a cobertura ficar abaixo de 99%.
