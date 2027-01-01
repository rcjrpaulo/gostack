require('reflect-metadata');
require('dotenv/config');

process.env.APP_SECRET = process.env.APP_SECRET || 'jest-app-secret';
process.env.APP_API_URL = process.env.APP_API_URL || 'http://localhost:3333';
process.env.APP_WEB_URL = process.env.APP_WEB_URL || 'http://localhost:3000';
process.env.MAIL_DRIVER = 'ethereal';

// The tests always use their own databases, never the development ones.
process.env.POSTGRES_DB = 'gobarber_test';
process.env.MONGO_DB = 'gobarber_test';
