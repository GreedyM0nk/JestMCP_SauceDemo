/**
 * Product Response Schema
 *
 * Defines expected structure for /products/{handle}.js responses.
 */

const productSchema = {
  id: 'number',
  title: 'string',
  handle: 'string',
  description: 'string',
  vendor: 'string',
  type: 'string',
  tags: 'object', // array
  price: 'number',
  price_min: 'number',
  price_max: 'number',
  available: 'boolean',
  price_varies: 'boolean',
  compare_at_price: 'any',    // null | number
  compare_at_price_min: 'number',
  compare_at_price_max: 'number',
  compare_at_price_varies: 'boolean',
  variants: 'object',        // array
  images: 'object',          // array
  featured_image: 'string',
  options: 'object',         // array
  url: 'string',
  media: 'object',           // array
};

const variantSchema = {
  id: 'number',
  title: 'string',
  option1: 'string',
  option2: 'any',  // null | string
  option3: 'any',  // null | string
  sku: 'string',
  requires_shipping: 'boolean',
  taxable: 'boolean',
  featured_image: 'any',    // null | object
  available: 'boolean',
  name: 'string',
  public_title: 'any',      // null | string
  options: 'object',        // array
  price: 'number',
  weight: 'number',
  compare_at_price: 'any',  // null | number
};

module.exports = { productSchema, variantSchema };
