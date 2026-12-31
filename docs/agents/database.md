# Dados do gobarber-backend

## Postgres (TypeORM)

| Tabela | O que guarda | Atenção |
| --- | --- | --- |
| `users` | Conta de cliente e de barbeiro (não há distinção) | `email` é único no banco |
| `appointments` | `provider_id`, `user_id` e `date` com fuso | Não há índice único de prestador e hora: pedidos simultâneos ocupam o mesmo horário |
| `user_tokens` | Token de recuperação de senha | Vale 2 horas a partir de `created_at` |

- Conexão em `src/shared/infra/typeorm/dataSource.ts`. A sessão do banco usa o fuso da API, porque `created_at` e
  `updated_at` não guardam fuso.
- Entidade nova entra na lista `entities` da conexão; não há busca por pasta.
- `synchronize` fica desligado: o banco só muda por migration.

### Migration nova

```bash
yarn typeorm migration:create src/shared/infra/typeorm/migrations/NomeDaMudanca
yarn migration:run
yarn migration:revert     # confira que o down funciona
yarn test:integration     # aplica todas em um banco de teste
```

Migration que já está na `master` não é editada.

## MongoDB

Coleção `notifications`: texto, destinatário e `read`. Só o `CreateAppointmentService` grava, e ainda não há rota de
leitura. Conexão em `mongoDataSource.ts`.

## Redis

| Chave | Conteúdo | Quem limpa |
| --- | --- | --- |
| `providers-list:<usuário>` | Prestadores, sem o próprio usuário | `CreateUserService` (todas) |
| `provider-appointments:<prestador>:<ano-mês-dia>` | Agenda do dia | `CreateAppointmentService` (aquele dia) |
| `ratelimit:*` | Limite de 5 requisições por segundo por IP | Expira sozinha |

As duas primeiras não expiram, e a troca de nome ou foto no perfil não limpa nenhuma delas (limitação conhecida). O dia e o mês vão sem zero à esquerda (`2027-1-4`) nos dois lados; se um mudar, a agenda
fica velha.
