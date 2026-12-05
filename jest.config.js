// TEST-CONTRACT-001: component and unit tests on the Expo Jest preset.
/** @type {import('jest').Config} */
export default {
  preset: 'jest-expo',
  roots: ['<rootDir>/src', '<rootDir>/modules'],
  testPathIgnorePatterns: ['/node_modules/', '/android/'],
  setupFiles: ['<rootDir>/jest.setup.js'],
  clearMocks: true,
  // Coverage scope for the premerge diff coverage: the TypeScript source.
  // The native C++ and Kotlin code is covered by native-tests and by hand.
  collectCoverageFrom: [
    'src/**/*.{ts,tsx}',
    'modules/*/src/**/*.ts',
    '!**/*.test.{ts,tsx}',
    '!**/test/**',
  ],
}
