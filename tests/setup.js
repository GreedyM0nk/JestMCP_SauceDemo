/**
 * Global Test Setup
 *
 * Runs after the Jest environment is set up (setupFilesAfterEnv).
 * - Warms up the session with an initial GET to establish cookies.
 * - Resets the cart to ensure a clean slate.
 * - Adds a global delay between each test to prevent Cloudflare 429s.
 */

const { api, sleep } = require('../src/clients/apiClient');
const { ensureCartEmpty } = require('../src/helpers/cartHelper');

beforeAll(async () => {
  // Warm up the agent — first request establishes a Shopify session cookie
  // which is required for cart and other AJAX endpoints.
  try {
    await api.getPage('/');
  } catch {
    // Ignore warm-up failures; tests will catch actual issues.
  }

  // Ensure the cart is empty before any suite runs so tests
  // are not affected by leftover state from previous runs.
  await ensureCartEmpty();
});

// ─── Rate-Limit Pacing ──────────────────────────────────────────────────────
// Cloudflare aggressively rate-limits this Shopify storefront.  Adding a small
// pause between every test prevents 429s from accumulating over a full run.
beforeEach(async () => {
  await sleep(3000);
});
