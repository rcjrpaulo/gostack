const { pathsToModuleNameMapper } = require('ts-jest');
const { compilerOptions } = require('./tsconfig.json');

module.exports = {
  clearMocks: true,
  collectCoverage: true,
  collectCoverageFrom: [
    '<rootDir>/src/**/*.ts',
    // integration tests (yarn test:integration)
    '!<rootDir>/src/**/*.integration.ts',
    // type declarations
    '!<rootDir>/src/**/*.d.ts',
    // configuration-only files (they read environment variables)
    '!<rootDir>/src/config/**',
    '!<rootDir>/src/shared/infra/typeorm/*.ts',
    // database migrations
    '!<rootDir>/src/shared/infra/typeorm/migrations/**',
    // entry point: only connects to the databases and starts the server
    '!<rootDir>/src/shared/infra/http/server.ts',
  ],
  coverageDirectory: 'coverage',
  coverageReporters: ['text', 'text-summary', 'lcov'],
  coverageThreshold: {
    global: { statements: 99, branches: 99, functions: 99, lines: 99 },
  },
  moduleNameMapper: pathsToModuleNameMapper(compilerOptions.paths, {
    prefix: '<rootDir>/',
  }),
  preset: 'ts-jest',
  setupFiles: ['<rootDir>/jest.setup.js'],
  testEnvironment: 'node',
  testMatch: ['**/*.spec.ts'],
};
