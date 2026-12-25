import 'dotenv/config';
import path from 'path';
import { DataSource } from 'typeorm';

import User from '@modules/users/infra/typeorm/entities/User';
import UserToken from '@modules/users/infra/typeorm/entities/UserToken';
import Appointment from '@modules/appointments/infra/typeorm/entities/Appointment';

// Conexão padrão (Postgres). Também é o arquivo usado pela CLI: yarn typeorm migration:run
export default new DataSource({
  type: 'postgres',
  host: process.env.POSTGRES_HOST,
  port: Number(process.env.POSTGRES_PORT || 5432),
  username: process.env.POSTGRES_USER,
  password: process.env.POSTGRES_PASS,
  database: process.env.POSTGRES_DB,
  uuidExtension: 'uuid-ossp',
  // As colunas created_at/updated_at são "timestamp" sem fuso: a sessão do banco
  // usa o mesmo fuso da API para as datas não saírem deslocadas.
  extra: {
    options: `-c timezone=${Intl.DateTimeFormat().resolvedOptions().timeZone}`,
  },
  entities: [User, UserToken, Appointment],
  migrations: [path.resolve(__dirname, 'migrations', '*.{ts,js}')],
});
