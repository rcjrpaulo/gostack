import 'reflect-metadata';
import 'dotenv/config';

import { dataSource, mongoDataSource } from '@shared/infra/typeorm';
import app from './app';

if (!process.env.APP_SECRET) {
  throw new Error('APP_SECRET is not set. Copy .env.example to .env.');
}

const port = Number(process.env.PORT || 3333);

Promise.all([dataSource.initialize(), mongoDataSource.initialize()]).then(() =>
  app.listen(port, () => console.log(`>> Server started on port ${port}!`)),
);
