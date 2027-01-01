import 'dotenv/config';
import path from 'path';
import { DataSource } from 'typeorm';

import User from '@modules/users/infra/typeorm/entities/User';
import UserToken from '@modules/users/infra/typeorm/entities/UserToken';
import Appointment from '@modules/appointments/infra/typeorm/entities/Appointment';

// Default connection (Postgres). Also the file used by the CLI: yarn typeorm migration:run
export default new DataSource({
  type: 'postgres',
  host: process.env.POSTGRES_HOST,
  port: Number(process.env.POSTGRES_PORT || 5432),
  username: process.env.POSTGRES_USER,
  password: process.env.POSTGRES_PASS,
  database: process.env.POSTGRES_DB,
  uuidExtension: 'uuid-ossp',
  // The created_at/updated_at columns are "timestamp" without time zone: the database session
  // uses the same time zone as the API so the dates do not come out shifted.
  extra: {
    options: `-c timezone=${Intl.DateTimeFormat().resolvedOptions().timeZone}`,
  },
  entities: [User, UserToken, Appointment],
  migrations: [path.resolve(__dirname, 'migrations', '*.{ts,js}')],
});
