const { pathsToModuleNameMapper } = require('ts-jest');
const { compilerOptions } = require('./tsconfig.json');

module.exports = {
  clearMocks: true,
  collectCoverage: true,
  collectCoverageFrom: [
    '<rootDir>/src/**/*.ts',
    // testes de integração (yarn test:integration)
    '!<rootDir>/src/**/*.integration.ts',
    // declarações de tipos
    '!<rootDir>/src/**/*.d.ts',
    // arquivos só de configuração (leem variáveis de ambiente)
    '!<rootDir>/src/config/**',
    '!<rootDir>/src/shared/infra/typeorm/*.ts',
    // migrations do banco
    '!<rootDir>/src/shared/infra/typeorm/migrations/**',
    // ponto de entrada: só conecta nos bancos e sobe o servidor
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
