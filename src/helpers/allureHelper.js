/**
 * Allure Report Helper
 *
 * Provides convenient wrappers around the allure-js-commons runtime API
 * for enriching test reports with metadata, steps, attachments, and labels.
 *
 * Usage in test files:
 *   const allureHelper = require('../../src/helpers/allureHelper');
 *   allureHelper.feature('Cart Operations');
 *   allureHelper.severity('critical');
 *   await allureHelper.step('Add item to cart', async () => { ... });
 */

const allure = require('allure-js-commons');

// ─── Severity Levels ─────────────────────────────────────────────────────────
const Severity = {
  BLOCKER: 'blocker',
  CRITICAL: 'critical',
  NORMAL: 'normal',
  MINOR: 'minor',
  TRIVIAL: 'trivial',
};

// ─── Label Helpers ───────────────────────────────────────────────────────────

/**
 * Set the severity level for the current test.
 * @param {string} level - One of Severity values
 */
const severity = (level) => allure.severity(level);

/**
 * Set the epic label (top-level grouping).
 * @param {string} name - e.g. "Sauce Demo Storefront"
 */
const epic = (name) => allure.epic(name);

/**
 * Set the feature label (mid-level grouping).
 * @param {string} name - e.g. "Cart Operations"
 */
const feature = (name) => allure.feature(name);

/**
 * Set the story label (low-level grouping).
 * @param {string} name - e.g. "Add item to cart"
 */
const story = (name) => allure.story(name);

/**
 * Set a human-readable description for the test (supports Markdown).
 * @param {string} markdown - Description text
 */
const description = (markdown) => allure.description(markdown);

/**
 * Set the test owner.
 * @param {string} name - Owner name
 */
const owner = (name) => allure.owner(name);

/**
 * Add tags/labels to the test.
 * @param  {...string} names - Tag names
 */
const tags = (...names) => allure.tags(...names);

/**
 * Add a custom parameter that shows in the report.
 * @param {string} name  - Parameter name
 * @param {string} value - Parameter value
 */
const parameter = (name, value) => allure.parameter(name, String(value));

// ─── Step Reporting ──────────────────────────────────────────────────────────

/**
 * Wrap a block of code in a named Allure step.
 * Steps appear as expandable tree nodes in the report.
 * @param {string} name - Step name
 * @param {Function} fn - Async function to execute within the step
 * @returns {Promise<*>} - The return value of fn
 */
const step = (name, fn) => allure.step(name, fn);

// ─── Attachments ─────────────────────────────────────────────────────────────

/**
 * Attach a JSON object to the current test/step.
 * @param {string} name - Attachment name
 * @param {object} data - JSON-serializable object
 */
const attachJSON = (name, data) =>
  allure.attachment(name, JSON.stringify(data, null, 2), 'application/json');

/**
 * Attach plain text to the current test/step.
 * @param {string} name - Attachment name
 * @param {string} text - Text content
 */
const attachText = (name, text) =>
  allure.attachment(name, text, 'text/plain');

/**
 * Attach an HTTP response summary to the report.
 * Useful for debugging failed API tests.
 * @param {object} response - Supertest response object
 */
const attachResponse = (response) => {
  const summary = {
    status: response.status,
    headers: response.headers,
    body: response.body,
  };
  return attachJSON('HTTP Response', summary);
};

module.exports = {
  Severity,
  severity,
  epic,
  feature,
  story,
  description,
  owner,
  tags,
  parameter,
  step,
  attachJSON,
  attachText,
  attachResponse,
};
