# GoBarber - backend

API do GoBarber, o projeto do bootcamp GoStack: agendamento de horários com prestadores de serviço (barbeiros).
Feita com Express 5, TypeScript, TypeORM (Postgres e MongoDB), Redis e tsyringe.
Projeto de estudo, usado pelo [`gobarber-web`](../gobarber-web) e pelo [`gobarber-app`](../gobarber-app).

## Arquitetura em poucas linhas

- Um módulo por assunto (`appointments`, `users`, `notifications`), com uma classe por caso de uso em `services/`.
- O service recebe interfaces no construtor (tsyringe). Em produção são Postgres, MongoDB e Redis; nos testes, classes em memória.
- Controller só traduz a requisição. Erro de regra é um `AppError`, respondido em um lugar só.

Detalhes em [`AGENTS.md`](AGENTS.md).

## Como rodar

Precisa do Node 24, do Yarn 1 e de Postgres, MongoDB e Redis (o `docker-compose.yml` sobe os três).

```bash
yarn                      # instala as dependências
cp .env.example .env      # depois preencha APP_SECRET e POSTGRES_PASS
docker compose up -d --wait   # sobe Postgres, MongoDB e Redis
yarn migration:run        # cria as tabelas no Postgres
yarn dev:server           # sobe em http://localhost:3333
```

Outros comandos:

```bash
yarn typecheck            # confere os tipos
yarn lint                 # ESLint + Prettier
yarn build                # compila para a pasta dist
yarn start                # roda o que foi compilado
yarn migration:revert     # desfaz a última migration
```

Com `MAIL_DRIVER=ethereal` os e-mails vão para uma caixa de teste do Ethereal e o link para ver o e-mail aparece no terminal.
Com `MAIL_DRIVER=ses` os e-mails saem pelo Amazon SES (precisa das variáveis `AWS_*`).

## Rotas

As rotas marcadas com "sim" na coluna Login precisam do header `Authorization: Bearer <token>`.

| Método | Rota | Login | O que faz |
| ------ | ---- | ----- | --------- |
| POST | `/users` | não | Cria um usuário |
| PATCH | `/users/avatar` | sim | Troca a foto do usuário (arquivo no campo `avatar`) |
| POST | `/sessions` | não | Faz login e devolve o token |
| GET | `/profile` | sim | Mostra o perfil de quem está logado |
| PUT | `/profile` | sim | Altera nome, e-mail e senha |
| POST | `/password/forgot` | não | Envia o e-mail de recuperação de senha |
| POST | `/password/reset` | não | Troca a senha usando o token do e-mail |
| GET | `/providers` | sim | Lista os prestadores |
| GET | `/providers/:id/month-availability` | sim | Dias livres do prestador no mês (`?month=&year=`) |
| GET | `/providers/:id/day-availability` | sim | Horas livres do prestador no dia (`?day=&month=&year=`) |
| POST | `/appointments` | sim | Cria um agendamento (`provider_id`, `date`) |
| GET | `/appointments/me` | sim | Agenda do prestador logado no dia (`?day=&month=&year=`) |
| GET | `/files/:arquivo` | não | Devolve uma foto enviada |

## Regras de negócio

Os caminhos abaixo ficam dentro de `src/`.

### Usuários

- Não podem existir dois usuários com o mesmo e-mail: `Email address already used.` (400) — `modules/users/services/CreateUserService.ts`.
- A senha é guardada como hash (bcrypt), nunca como texto — `modules/users/providers/HashProvider/implementations/BCryptHashProvider.ts`.
- A senha nunca aparece nas respostas da API; no lugar do nome do arquivo da foto, a API devolve `avatar_url` — `modules/users/infra/typeorm/entities/User.ts`.
- Todo usuário também é um prestador.

### Login e token (JWT)

- O login precisa de e-mail e senha certos. Se um dos dois estiver errado, a resposta é sempre a mesma: `Incorrect email/password combination.` (401) — `modules/users/services/AuthenticateUserService.ts`.
- O token é assinado com `APP_SECRET`, guarda o id do usuário e vale 1 dia — `config/auth.ts`.
- Rotas com login, sem token, respondem `JWT token is missing` (401). Com token inválido, vencido ou assinado com outro segredo, `Invalid JWT token` (401) — `modules/users/infra/http/middlewares/ensureAuthenticated.ts`.
- O servidor não sobe sem `APP_SECRET` — `shared/infra/http/server.ts`.

### Perfil

- Só é possível ver e alterar o próprio perfil. Se o usuário do token não existe mais: `User not found.` (404) — `modules/users/services/ShowProfileService.ts`.
- O e-mail não pode ser trocado por um que já é de outro usuário: `E-mail already in use.` (400).
- Para trocar a senha é preciso informar a senha antiga, e ela tem que estar certa.
- Nome e e-mail são sempre trocados pelos valores enviados — `modules/users/services/UpdateProfileService.ts`.

### Foto (avatar)

- Só o usuário logado troca a própria foto. Sem arquivo: `Avatar file is required.` (400) — `modules/users/infra/http/controllers/UserAvatarController.ts`.
- O arquivo é salvo com 20 caracteres aleatórios na frente do nome original — `config/upload.ts`.
- Ao enviar uma foto nova, a foto antiga é apagada — `modules/users/services/UpdateUserAvatarService.ts`.
- As fotos ficam em `tmp/uploads` e são devolvidas em `/files/<arquivo>` — `shared/container/providers/StorageProvider/implementations/DiskStorageProvider.ts`.

### Recuperação de senha

- O e-mail informado precisa ser de um usuário: `E-mail does not exists` (400).
- Cada pedido cria um token novo e envia um e-mail com o link `APP_WEB_URL/reset-password?token=<token>` — `modules/users/services/SendForgotPasswordEmailService.ts`.
- O token vale 2 horas. Depois disso: `Token to reset password expired.` (400).
- Token que não existe: `User token does not exists.` (404). Usuário do token que não existe mais: `User does not exists.` (404).
- A senha nova também é guardada como hash — `modules/users/services/ResetPasswordService.ts`.
- O token não é apagado depois de usado: dentro das 2 horas ele pode ser usado de novo.

### Prestadores

- A lista traz todos os usuários, menos quem está logado.
- A lista fica guardada no cache (Redis), uma por usuário, e o cache é limpo só quando um usuário novo é criado (limitação conhecida: nome ou foto trocados no perfil não aparecem na lista até lá) — `modules/appointments/services/ListProvidersService.ts` e `modules/users/services/CreateUserService.ts`.

### Agendamentos

Regras em `modules/appointments/services/CreateAppointmentService.ts`:

- Todo agendamento começa em hora cheia: 13:35 vira 13:00. Cada um dura 1 hora.
- Não dá para agendar em uma hora que já começou: `You can't create an appointment on a past date` (400).
- Não dá para agendar consigo mesmo: `You can't create an appointment with yourself` (400).
- Só existem horários das 8h às 17h (o último começa às 17h): `You can only create appointments between 8am and 5pm` (400).
- Um prestador só tem um agendamento por horário: `This appointment is already booked` (400).
- O prestador recebe uma notificação (salva no MongoDB) a cada agendamento novo.
- O cache da agenda do prestador naquele dia é limpo a cada agendamento novo.
- A API não confere se o `provider_id` é de um usuário que existe.
- Se dois clientes pedirem o mesmo horário no mesmo instante, só um consegue; o outro recebe o aviso de horário ocupado. Quem garante é o índice único `AppointmentProviderDate`, no Postgres. Se o banco já tiver horários repetidos, a migration falha sem apagar nada: resolva os repetidos e rode de novo.

### Disponibilidade e agenda

- No dia, a API devolve as 10 horas (8h às 17h). Uma hora fica indisponível se já tem agendamento ou se já passou — `modules/appointments/services/ListProviderDayAvailabilityService.ts`.
- No mês, um dia fica disponível se ainda não acabou e tem menos de 10 agendamentos — `modules/appointments/services/ListProviderMonthAvailabilityService.ts`.
- A agenda (`/appointments/me`) mostra só os agendamentos do prestador logado no dia pedido, com os dados do cliente, e fica guardada no cache — `modules/appointments/services/ListProviderAppointmentsService.ts`.

### Geral

- Cada IP pode fazer 5 requisições por segundo. Acima disso: `Too many requests` (429). Só `/files` fica fora do limite — `shared/infra/http/middlewares/rateLimiter.ts`.
- Erros de regra respondem `{ "status": "error", "message": "..." }` com o código do erro. Erros inesperados respondem 500 com `Internal server error`, sem detalhes — `shared/infra/http/app.ts`.
- Os dados enviados não são validados (campos obrigatórios, formato do e-mail, tamanho da senha).

## Testes

```bash
yarn test
```

Roda os testes de unidade e os testes das rotas (`*.spec.ts`) com Jest, `ts-jest` e `supertest`.
Não precisa de banco: os testes usam os repositórios e providers falsos das pastas `fakes`.
O comando falha se statements, branches, functions ou lines ficarem abaixo de 99% (`jest.config.js`). O relatório completo fica em `coverage/lcov-report/index.html`.

Ficam fora da cobertura, por não terem regra para testar:

- `src/config/**`: só leem variáveis de ambiente;
- `src/shared/infra/typeorm/*.ts`: só descrevem as conexões com os bancos;
- `src/shared/infra/typeorm/migrations/**`: criação das tabelas;
- `src/shared/infra/http/server.ts`: só conecta nos bancos e sobe o servidor;
- `src/**/*.d.ts`: declarações de tipos.

Tudo isso roda de verdade nos testes de integração:

```bash
yarn test:integration
```

Esse comando precisa de Postgres, MongoDB e Redis no ar (os do `.env`). Ele cria e usa os bancos `gobarber_test`, roda as migrations e apaga os dados desses bancos de teste a cada execução. Os bancos de desenvolvimento não são tocados.

## Anotações do curso

Requisitos planejados nas aulas. Ainda não foram feitos: envio de e-mail em segundo plano, confirmação da senha nova, lista de notificações não lidas e notificações em tempo real (Socket.io).

### Recuperação de Senha

**RF (Requisitos Funcionais)**

- O usuário deve poder recuperar sua senha informando o seu email;
- O usuário deve receber um e-mail com instruções de recuperação de senha;
- O usuário deve poder resetar sua senha;

**RNF (Requisitos Não Funcionais)**

- Utilizar Mailtrap para testar envios em ambiente de dev;
- Utilizar Amazon SES para envios em produção;
- O envio de e-mails deve acontecer em segundo plano (background job);

**RN (Regras de Negócio)**

- O link enviado por e-mail para resetar senha deve expirar em 2h;
- O usuário precisa confirmar a nova senha ao resetar sua senha;

### Atualização de Perfil

**RF (Requisitos Funcionais)**

- O usuário deve poder atualizar o seu nome, e-mail e senha;

**RN (Regras de Negócio)**

- O usuário não pode alterar seu e-mail para um e-mail já utilizado;
- Para atualizar sua senha, o usuário deve informar a senha antiga;
- Para atualizar sua senha, o usuário precisa confirmar a nova senha;

### Painel do Prestador

**RF (Requisitos Funcionais)**

- O usuário deve poder listar seus agendamentos de um dia específico;
- O prestador deve receber uma notificação sempre que houver um novo agendamento;
- O prestador deve poder visualizar as notificações não lidas;

**RNF (Requisitos Não Funcionais)**

- Os agendamentos do prestador no dia devem ser armazenados em cache;
- As notificações do prestador devem ser armazenadas no MongoDB;
- As notificações do prestador devem ser enviadas em tempo real utilizando Socket.io;

**RN (Regras de Negócio)**

- A listagem de agendamentos deve ser apenas do prestador logado;

### Agendamento de Serviços

**RF (Requisitos Funcionais)**

- O usuário deve poder listar todos os prestadores de serviço cadastrados;
- O usuário deve poder listar os dias de um mês com pelo menos um horário disponível de um prestador;
- O usuário deve poder listar horários disponíveis em um dia específico de um prestador;
- O usuário deve poder realizar um novo agendamento com um prestador;

**RNF (Requisitos Não Funcionais)**

- A listagem de prestadores deve ser armazenada em cache;

**RN (Regras de Negócio)**

- Cada agendamento deve durar 1h exatamente;
- Os agendamentos devem estar disponíveis entre 8h e 18h (primeiro às 8h, último às 17h);
- O usuário não pode agendar em um horário já ocupado;
- O usuário não pode agendar em um horário que já passou;
- O usuário não pode agendar serviços consigo mesmo;
