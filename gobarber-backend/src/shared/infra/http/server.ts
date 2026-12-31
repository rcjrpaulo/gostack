import 'reflect-metadata';
import 'dotenv/config';

import { dataSource, mongoDataSource } from '@shared/infra/typeorm';
import app from './app';

if (!process.env.APP_SECRET) {
  throw new Error('APP_SECRET is not set. Copy .env.example to .env.');
}

const port = Number(process.env.PORT || 3333);

void Promise.all([dataSource.initialize(), mongoDataSource.initialize()]).then(
  () =>
    // No Express 5 o erro de porta ocupada chega aqui, no callback do listen.
    app.listen(port, error => {
      if (error) {
        throw error;
      }

      console.log(`>> Server started on port ${port}!`);
    }),
);
