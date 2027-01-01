import 'dotenv/config';
import { DataSource } from 'typeorm';

import Notification from '@modules/notifications/infra/typeorm/schemas/Notification';

// MongoDB connection (notifications)
export default new DataSource({
  type: 'mongodb',
  host: process.env.MONGO_HOST,
  port: Number(process.env.MONGO_PORT || 27017),
  database: process.env.MONGO_DB,
  entities: [Notification],
});
