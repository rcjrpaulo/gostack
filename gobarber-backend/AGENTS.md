# gobarber-backend

API do GoBarber em Express 5 e TypeScript. Regras gerais em [`../AGENTS.md`](../AGENTS.md); regras de negócio no
[`README.md`](README.md); tabelas e cache em [`../docs/agents/database.md`](../docs/agents/database.md).

## Caminho de uma requisição

```
routes → middlewares → controller → service → interface do repositório/provider ← implementação
```

Exemplo, `POST /appointments`: `appointments.routes.ts` exige login, `AppointmentsController` lê o corpo e chama
`CreateAppointmentService`, que aplica as regras e só conhece `IAppointmentsRepository`, `INotificationsRepository` e
`ICacheProvider`.

## Pastas

```
src/modules/<assunto>/        appointments, notifications, users
  dtos/                       entrada dos repositórios
  infra/http/                 routes, controllers, middlewares
  infra/typeorm/              entities (ou schemas do Mongo) e repositórios de verdade
  repositories/               interfaces; fakes/ tem as versões em memória dos testes
  services/                   uma classe por caso de uso, com um método run()
src/shared/container/         registro das implementações e dos providers (cache, e-mail, templates, arquivos)
src/shared/infra/             app Express, conexões e migrations
src/config/                   leitura das variáveis de ambiente
```

## Regras deste projeto

- Service não importa Express, TypeORM nem Redis. Recebe tudo no construtor, com `@inject('Nome')`.
- Controller não tem regra: lê a requisição, resolve o service no contêiner e responde.
- Erro de regra é `throw new AppError(mensagem, código)`. O tratador único fica em `shared/infra/http/app.ts`. No
  Express 5 a promessa rejeitada já chega nele, então não há try/catch em controller.
- Dependência nova de um service: interface em `repositories/` ou `models/`, implementação, fake e registro em
  `shared/container/index.ts`. Sem o registro os testes de unidade passam e a rota quebra;
  `shared/container/index.spec.ts` existe para pegar isso.
- Quem cria agendamento limpa o cache daquele dia; quem cria usuário limpa `providers-list`. Escrita nova que mude uma
  dessas listas precisa fazer o mesmo.
- `date-fns` usa o fuso do servidor: as horas das 8h às 17h são as do fuso em que a API roda.

## Testes

`*.spec.ts` ao lado do código, com os fakes. `app.integration.ts` usa os três bancos: `docker compose up -d --wait`,
depois `yarn test:integration`. Ele só toca nos bancos `gobarber_test`.
