/**
 * Reusable Validators
 *
 * Shared validation functions that encapsulate common assertion patterns.
 * Keeps test files DRY and assertions consistent.
 */

const config = require('../config');

/**
 * Assert response time is within acceptable limits.
 * @param {number} startTime - Date.now() captured before the request
 * @param {number} [maxMs] - maximum allowed duration
 */
function assertResponseTime(startTime, maxMs = config.maxResponseTime) {
  const elapsed = Date.now() - startTime;
  expect(elapsed).toBeLessThan(maxMs);
}

/**
 * Assert a product JSON object has all required fields.
 * @param {Object} product
 */
function assertProductFields(product) {
  expect(product).toHaveProperty('id');
  expect(product).toHaveProperty('title');
  expect(product).toHaveProperty('handle');
  expect(product).toHaveProperty('vendor');
  expect(product).toHaveProperty('type');
  expect(product).toHaveProperty('variants');
  expect(product).toHaveProperty('images');
  expect(product).toHaveProperty('options');
}

/**
 * Assert a product variant has all required fields.
 * @param {Object} variant
 */
function assertVariantFields(variant) {
  expect(variant).toHaveProperty('id');
  expect(variant).toHaveProperty('title');
  expect(variant).toHaveProperty('price');
  expect(variant).toHaveProperty('available');
  expect(variant).toHaveProperty('sku');
}

/**
 * Assert a cart response has the canonical Shopify structure.
 * @param {Object} cart
 */
function assertCartStructure(cart) {
  expect(cart).toHaveProperty('token');
  expect(cart).toHaveProperty('note');
  expect(cart).toHaveProperty('attributes');
  expect(cart).toHaveProperty('total_price');
  expect(cart).toHaveProperty('total_discount');
  expect(cart).toHaveProperty('item_count');
  expect(cart).toHaveProperty('items');
  expect(cart).toHaveProperty('currency');
}

/**
 * Assert each cart line item has all expected fields.
 * @param {Object} item
 */
function assertCartItemFields(item) {
  const requiredFields = [
    'id',
    'quantity',
    'variant_id',
    'key',
    'title',
    'price',
    'original_price',
    'discounted_price',
    'line_price',
    'total_discount',
    'sku',
    'vendor',
    'product_id',
    'product_type',
    'url',
    'image',
    'handle',
    'requires_shipping',
  ];
  requiredFields.forEach((field) => {
    expect(item).toHaveProperty(field);
  });
}

/**
 * Assert cart total equals sum of line items' final_line_price.
 * @param {Object} cart
 */
function assertCartTotalMatchesItems(cart) {
  const calculatedTotal = cart.items.reduce(
    (sum, item) => sum + item.final_line_price,
    0,
  );
  expect(cart.total_price).toBe(calculatedTotal);
}

/**
 * Assert a search suggestion product has required fields.
 * @param {Object} product
 */
function assertSearchProductFields(product) {
  expect(product).toHaveProperty('id');
  expect(product).toHaveProperty('title');
  expect(product).toHaveProperty('handle');
  expect(product).toHaveProperty('price');
  expect(product).toHaveProperty('url');
  expect(product).toHaveProperty('image');
  expect(product).toHaveProperty('type');
  expect(product).toHaveProperty('vendor');
  expect(product).toHaveProperty('available');
}

/**
 * Assert a collection product has required fields.
 * @param {Object} product
 */
function assertCollectionProductFields(product) {
  expect(product).toHaveProperty('id');
  expect(product).toHaveProperty('title');
  expect(product).toHaveProperty('handle');
  expect(product).toHaveProperty('vendor');
  expect(product).toHaveProperty('product_type');
  expect(product).toHaveProperty('variants');
  expect(product).toHaveProperty('images');
}

module.exports = {
  assertResponseTime,
  assertProductFields,
  assertVariantFields,
  assertCartStructure,
  assertCartItemFields,
  assertCartTotalMatchesItems,
  assertSearchProductFields,
  assertCollectionProductFields,
};
