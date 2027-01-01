require('reflect-metadata');

// Values used only in the tests (they are not real secrets).
process.env.APP_SECRET = 'jest-app-secret';
process.env.APP_API_URL = 'http://localhost:3333';
process.env.APP_WEB_URL = 'http://localhost:3000';
process.env.REDIS_HOST = 'localhost';
process.env.REDIS_PORT = '6379';
delete process.env.REDIS_PASS;
delete process.env.MAIL_DRIVER;
