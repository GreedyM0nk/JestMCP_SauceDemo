/**
 * Jest Configuration
 *
 * - Uses allure-jest/node test environment for rich interactive HTML reports.
 * - Uses the custom test setup for global hooks.
 * - Runs tests sequentially (--runInBand) because cart tests are stateful.
 * - Coverage collected from src/ helpers.
 */

module.exports = {
  // Allure test environment — wraps 'node' and captures results + enables runtime API
  testEnvironment: 'allure-jest/node',
  testEnvironmentOptions: {
    resultsDir: './allure-results',
    links: {
      issue: {
        nameTemplate: 'Issue #%s',
        urlTemplate: 'https://github.com/issues/%s',
      },
    },
    environmentInfo: {
      'Node.js': process.version,
      Framework: 'Jest + Supertest',
      Target: 'Sauce Demo Shopify Storefront',
      OS: process.platform,
    },
  },
  testMatch: ['**/tests/**/*.test.js'],
  // dotenv is loaded explicitly in src/config/index.js with correct path resolution
  setupFiles: [],
  setupFilesAfterEnv: ['./tests/setup.js'],
  testTimeout: 300000,
  verbose: true,
  collectCoverageFrom: ['src/**/*.js'],
  coverageDirectory: 'coverage',
  // Run test suites in a defined order (storefront → products → cart → search → collections → analytics)
  testSequencer: './tests/sequencer.js',
};
