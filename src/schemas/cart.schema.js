/**
 * Cart Response Schema
 *
 * Defines expected structure for /cart.js responses.
 */

const cartSchema = {
  token: 'string',
  note: 'any',                 // null | string
  attributes: 'object',
  original_total_price: 'number',
  total_price: 'number',
  total_discount: 'number',
  total_weight: 'number',
  item_count: 'number',
  items: 'object',             // array
  requires_shipping: 'boolean',
  currency: 'string',
  items_subtotal_price: 'number',
  cart_level_discount_applications: 'object', // array
};

const cartItemSchema = {
  id: 'number',
  properties: 'object',
  quantity: 'number',
  variant_id: 'number',
  key: 'string',
  title: 'string',
  price: 'number',
  original_price: 'number',
  discounted_price: 'number',
  line_price: 'number',
  original_line_price: 'number',
  total_discount: 'number',
  discounts: 'object',        // array
  sku: 'string',
  grams: 'number',
  vendor: 'string',
  taxable: 'boolean',
  product_id: 'number',
  product_has_only_default_variant: 'boolean',
  gift_card: 'boolean',
  final_price: 'number',
  final_line_price: 'number',
  url: 'string',
  featured_image: 'object',
  image: 'string',
  handle: 'string',
  requires_shipping: 'boolean',
  product_type: 'string',
  product_title: 'string',
  variant_title: 'any',       // null | string
  variant_options: 'object',  // array
  options_with_values: 'object', // array
};

module.exports = { cartSchema, cartItemSchema };
