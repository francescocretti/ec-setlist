// TEST-CONTRACT-001: component and unit tests on the Expo Jest preset.
/** @type {import('jest').Config} */
export default {
  preset: 'jest-expo',
  roots: ['<rootDir>/src', '<rootDir>/modules'],
  testPathIgnorePatterns: ['/node_modules/', '/android/'],
  clearMocks: true,
}
