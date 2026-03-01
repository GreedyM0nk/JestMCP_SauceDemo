/**
 * Configuration Module
 *
 * Centralises environment-based configuration. All test files import
 * config values from here instead of reading process.env directly.
 */

const path = require('path');

// Disable TLS certificate verification for test environment
// (Shopify dev storefronts may present certificates that Node cannot verify)
process.env.NODE_TLS_REJECT_UNAUTHORIZED = '0';

// Explicitly resolve .env from the project root so it loads regardless of CWD
require('dotenv').config({ path: path.resolve(__dirname, '../../.env') });

const config = {
  baseUrl: process.env.BASE_URL || 'https://sauce-demo.myshopify.com',
  requestTimeout: parseInt(process.env.REQUEST_TIMEOUT, 10) || 10000,

  products: {
    greyJacket: process.env.PRODUCT_HANDLE_1 || 'grey-jacket',
    noirJacket: process.env.PRODUCT_HANDLE_2 || 'noir-jacket',
  },

  variants: {
    greyJacket: parseInt(process.env.VARIANT_ID_GREY_JACKET, 10) || 611945025,
    noirJacketSBlue:
      parseInt(process.env.VARIANT_ID_NOIR_JACKET_S_BLUE, 10) || 611952521,
    invalid: 999999999999, // For negative tests
  },

  collections: {
    all: process.env.COLLECTION_HANDLE || 'all',
    frontpage: process.env.COLLECTION_HANDLE_FRONTPAGE || 'frontpage',
    nonExistent: 'non-existent-collection',
  },

  /** Standard AJAX API headers used by Shopify storefront JS */
  defaultHeaders: {
    Accept: 'application/json',
    'X-Requested-With': 'XMLHttpRequest',
    'User-Agent':
      'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36',
  },

  /**
   * Max acceptable response time for performance assertions (ms).
   * Values are generous because the API is behind Cloudflare rate-limiting
   * and requests may involve automatic retry back-off.
   */
  maxResponseTime: 60000,
  maxApiResponseTime: 60000,
};

module.exports = config;
