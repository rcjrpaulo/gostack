const preset = require('@react-native/jest-preset/jest-preset');

// Libraries published as untranspiled ES modules / TypeScript sources.
const transformed = [
  '@react-native-async-storage',
  '@react-native-community',
  '@react-native-vector-icons',
  '@react-navigation',
  'react-native-gesture-handler',
].join('|');

module.exports = {
  preset: '@react-native/jest-preset',
  testMatch: ['**/__tests__/**/*.test.[jt]s?(x)'],
  setupFiles: [
    './node_modules/react-native-gesture-handler/jestSetup.js',
    './jest.setup.js',
  ],
  setupFilesAfterEnv: ['./jest.setupAfterEnv.js'],
  testTimeout: 30000,
  collectCoverage: true,
  collectCoverageFrom: ['src/**/*.{ts,tsx}', '!src/**/*.d.ts'],
  coverageThreshold: {
    global: {
      statements: 99,
      branches: 99,
      functions: 99,
      lines: 99,
    },
  },
  transformIgnorePatterns: preset.transformIgnorePatterns.map(pattern =>
    pattern.replace('node_modules/(?!', `node_modules/(?!(${transformed})/|`),
  ),
};
