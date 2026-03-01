/**
 * Test Data Module
 *
 * Single source of truth for all test data constants.
 * Follows the *Object Mother* / *Test Data Builder* pattern:
 *  - Constants for known entities (products, variants, prices).
 *  - Factory functions to create request payloads.
 */

const config = require('../config');

// ─── Known Products ─────────────────────────────────────────────────────────

const PRODUCTS = {
  greyJacket: {
    id: 263739389,
    title: 'Grey jacket',
    handle: 'grey-jacket',
    price: 5500, // £55.00
    variantId: config.variants.greyJacket,
    available: true,
  },
  noirJacket: {
    id: 263739393,
    title: 'Noir jacket',
    handle: 'noir-jacket',
    price: 6000, // £60.00
    variantId: config.variants.noirJacketSBlue,
    variantCount: 6,
    sizes: ['S', 'M', 'L'],
    colors: ['Blue', 'Red'],
    available: true,
  },
  stripedTop: { title: 'Striped top', handle: 'striped-top' },
  blackHeels: { title: 'Black heels', handle: 'black-heels' },
  bronzeSandals: { title: 'Bronze sandals', handle: 'bronze-sandals' },
  brownShades: { title: 'Brown Shades', handle: 'brown-shades' },
  whiteSandals: { title: 'White sandals', handle: 'white-sandals' },
};

const ALL_PRODUCT_TITLES = Object.values(PRODUCTS).map((p) => p.title);

// ─── Store Info ─────────────────────────────────────────────────────────────

const STORE = {
  name: 'Sauce Demo',
  currency: 'GBP',
  totalProducts: 7,
};

// ─── Payload Factories ──────────────────────────────────────────────────────

/**
 * Build a cart-add payload.
 * @param {number} variantId
 * @param {number} quantity
 * @returns {{ id: number, quantity: number }}
 */
function buildAddToCartPayload(variantId, quantity = 1) {
  return { id: variantId, quantity };
}

/**
 * Build a cart-change (line-based) payload.
 * @param {number} line - 1-indexed line number
 * @param {number} quantity
 * @returns {{ line: number, quantity: number }}
 */
function buildChangeCartPayload(line, quantity) {
  return { line, quantity };
}

/**
 * Build a batch-update payload keyed by variant ID.
 * @param {Object<string, number>} updates - variantId → quantity
 * @returns {{ updates: Object }}
 */
function buildUpdateCartPayload(updates) {
  return { updates };
}

module.exports = {
  PRODUCTS,
  ALL_PRODUCT_TITLES,
  STORE,
  buildAddToCartPayload,
  buildChangeCartPayload,
  buildUpdateCartPayload,
};
