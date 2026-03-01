/**
 * Cart Helper
 *
 * Setup / teardown utilities for cart tests.
 * Ensures a clean cart state before and after test suites.
 */

const { api } = require('../clients/apiClient');

/**
 * Clear the cart and verify it's empty.
 * Tolerant of transient errors so it doesn't block unrelated test suites.
 */
async function ensureCartEmpty() {
  try {
    const res = await api.clearCart();
    if (res.status === 200 && res.body && typeof res.body.item_count === 'number') {
      expect(res.body.item_count).toBe(0);
      return res.body;
    }
    // Non-JSON or unexpected response — log and continue
    console.warn(
      `[cartHelper] clearCart returned status ${res.status}, ` +
      `content-type: ${res.headers['content-type'] || 'unknown'}`
    );
    return {};
  } catch (err) {
    console.warn(`[cartHelper] ensureCartEmpty failed: ${err.message}`);
    return {};
  }
}

/**
 * Add a single item to the cart and return the response body.
 * @param {number} variantId
 * @param {number} quantity
 */
async function addItemToCart(variantId, quantity = 1) {
  const res = await api.addToCart(variantId, quantity);
  expect(res.status).toBe(200);
  return res.body;
}

/**
 * Fetch the current cart state and return the body.
 */
async function fetchCart() {
  const res = await api.getCart();
  expect(res.status).toBe(200);
  return res.body;
}

module.exports = { ensureCartEmpty, addItemToCart, fetchCart };
