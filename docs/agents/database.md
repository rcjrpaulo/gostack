# gobarber-backend data

## Postgres (TypeORM)

| Table | What it stores | Watch out for |
| --- | --- | --- |
| `users` | Account of both clients and barbers (there is no distinction) | `email` is unique in the database |
| `appointments` | `provider_id`, `user_id` and `date` with time zone | Unique index `AppointmentProviderDate` on provider and hour: of two simultaneous requests, only one gets the hour |
| `user_tokens` | Password recovery token | Valid for 2 hours from `created_at` |

- Connection in `src/shared/infra/typeorm/dataSource.ts`. The database session uses the API's time zone, because
  `created_at` and `updated_at` do not store one.
- A new entity goes into the `entities` list of the connection; there is no lookup by folder.
- `synchronize` stays off: the database only changes through migrations.

### New migration

```bash
yarn typeorm migration:create src/shared/infra/typeorm/migrations/NameOfTheChange
yarn migration:run
yarn migration:revert     # check that the down works
yarn test:integration     # applies all of them to a test database
```

A migration that is already on `master` is not edited.

## MongoDB

`notifications` collection: text, recipient and `read`. Only `CreateAppointmentService` writes to it, and there is no route
to read it yet. Connection in `mongoDataSource.ts`.

## Redis

| Key | Content | Who clears it |
| --- | --- | --- |
| `providers-list:<user>` | Providers, without the user itself | `CreateUserService` (all of them) |
| `provider-appointments:<provider>:<year-month-day>` | Schedule of the day | `CreateAppointmentService` (that day) |
| `ratelimit:*` | Limit of 5 requests per second per IP | Expires by itself |

The first two do not expire, and changing the name or photo in the profile clears neither of them (known limitation). The
day and the month have no leading zero (`2027-1-4`) on both sides; if one changes, the schedule goes stale.
