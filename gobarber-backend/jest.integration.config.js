const baseConfig = require('./jest.config');

// Testes de integração: usam Postgres, MongoDB e Redis de verdade (yarn test:integration)
module.exports = {
  ...baseConfig,
  collectCoverage: false,
  coverageThreshold: undefined,
  setupFiles: ['<rootDir>/jest.integration.setup.js'],
  testMatch: ['**/*.integration.ts'],
  testTimeout: 120000,
};
