const baseConfig = require('./jest.config');

// Integration tests: they use real Postgres, MongoDB and Redis (yarn test:integration)
module.exports = {
  ...baseConfig,
  collectCoverage: false,
  coverageThreshold: undefined,
  setupFiles: ['<rootDir>/jest.integration.setup.js'],
  testMatch: ['**/*.integration.ts'],
  testTimeout: 120000,
};
