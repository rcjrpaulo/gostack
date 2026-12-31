# gostack-rocketseat

Projetos feitos durante o bootcamp GoStack, da Rocketseat, em 2020 e atualizados em dezembro de 2026.

Cada pasta é um projeto independente, com suas próprias dependências e um README com as regras de negócio e o passo a passo para rodar.

## Telas

Prints dos projetos rodando localmente, com dados fictícios. Há mais no README de cada pasta.

<a href="gobarber-web"><img src="gobarber-web/docs/prints/agenda.png" alt="GoBarber: horários marcados no dia, com o calendário" width="800"></a>

| GoBarber: login | GoBarber: perfil | GitHub Explorer |
| --- | --- | --- |
| <a href="gobarber-web"><img src="gobarber-web/docs/prints/login.png" alt="GoBarber: tela de login" height="300"></a> | <a href="gobarber-web"><img src="gobarber-web/docs/prints/perfil.png" alt="GoBarber: perfil do barbeiro" height="300"></a> | <a href="primeiro-projeto-react"><img src="primeiro-projeto-react/docs/prints/busca.png" alt="GitHub Explorer: busca de repositórios" height="300"></a> |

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
