/**
 * API Client — Supertest wrapper
 *
 * Provides a thin abstraction over supertest that:
 *  - Pre-configures the base URL from config.
 *  - Attaches default AJAX headers on every request.
 *  - Exposes domain-specific helper methods (product, cart, search, etc.)
 *    so test files stay declarative.
 *
 * Design pattern: *Facade* — hides low-level HTTP details behind a
 * clean, domain-oriented interface.
 */

const supertest = require('supertest');
const superagent = require('superagent');
const config = require('../config');

// ─── Response Parsing ───────────────────────────────────────────────────────
// Shopify's AJAX endpoints (*.js) return Content-Type "text/javascript" even
// though the body is valid JSON.  Register the JSON parser for that MIME type
// so superagent populates res.body automatically.
superagent.parse['text/javascript'] = superagent.parse['application/json'];

/**
 * Creates a pre-configured supertest agent bound to the store's base URL.
 * The agent automatically maintains cookies across requests, which is
 * required for Shopify cart session handling.
 */
function createAgent() {
  return supertest.agent(config.baseUrl);
}

// ─── Singleton Agent ────────────────────────────────────────────────────────
// A shared agent keeps the cookie jar alive across sequential cart operations.
let _agent;

function getAgent() {
  if (!_agent) {
    _agent = createAgent();
  }
  return _agent;
}

/** Reset the shared agent (useful between test suites). */
function resetAgent() {
  _agent = null;
}

// ─── Rate-Limit Retry ───────────────────────────────────────────────────────
// Cloudflare returns 429 when requests arrive too quickly.
// This wrapper retries with exponential back-off so tests stay reliable.
const RETRY_DELAYS = [5000, 15000, 30000]; // ms — up to 3 retries with long back-off

async function withRetry(requestFn) {
  let response = await requestFn();
  for (let i = 0; i < RETRY_DELAYS.length && response.status === 429; i++) {
    await new Promise((r) => setTimeout(r, RETRY_DELAYS[i]));
    response = await requestFn();
  }
  return response;
}

/** Delay helper for pacing requests between tests. */
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

// ─── Domain Helpers ─────────────────────────────────────────────────────────

const api = {
  // ── Products ──────────────────────────────────────────────────────────────
  /** GET /products/:handle.js */
  getProduct(handle) {
    return withRetry(() =>
      getAgent()
        .get(`/products/${handle}.js`)
        .set(config.defaultHeaders)
        .timeout({ response: config.requestTimeout }),
    );
  },

  // ── Cart ──────────────────────────────────────────────────────────────────
  /** GET /cart.js */
  getCart() {
    return withRetry(() =>
      getAgent()
        .get('/cart.js')
        .set(config.defaultHeaders)
        .timeout({ response: config.requestTimeout }),
    );
  },

  /** POST /cart/add.js with JSON body */
  addToCart(variantId, quantity = 1) {
    return withRetry(() =>
      getAgent()
        .post('/cart/add.js')
        .set({ ...config.defaultHeaders, 'Content-Type': 'application/json' })
        .send({ id: variantId, quantity })
        .timeout({ response: config.requestTimeout }),
    );
  },

  /** POST /cart/add.js with form-urlencoded body */
  addToCartForm(variantId, quantity = 1) {
    return withRetry(() =>
      getAgent()
        .post('/cart/add.js')
        .set({
          ...config.defaultHeaders,
          'Content-Type': 'application/x-www-form-urlencoded',
          Accept: 'application/json, text/javascript, */*; q=0.01',
        })
        .send(`id=${variantId}&quantity=${quantity}`)
        .timeout({ response: config.requestTimeout }),
    );
  },

  /** POST /cart/change.js — change line item quantity */
  changeCartItem(line, quantity) {
    return withRetry(() =>
      getAgent()
        .post('/cart/change.js')
        .set({ ...config.defaultHeaders, 'Content-Type': 'application/json' })
        .send({ line, quantity })
        .timeout({ response: config.requestTimeout }),
    );
  },

  /** POST /cart/update.js — batch update by variant ID */
  updateCart(updates) {
    return withRetry(() =>
      getAgent()
        .post('/cart/update.js')
        .set({ ...config.defaultHeaders, 'Content-Type': 'application/json' })
        .send({ updates })
        .timeout({ response: config.requestTimeout }),
    );
  },

  /** POST /cart/update.js — update cart note */
  updateCartNote(note) {
    return withRetry(() =>
      getAgent()
        .post('/cart/update.js')
        .set({ ...config.defaultHeaders, 'Content-Type': 'application/json' })
        .send({ note })
        .timeout({ response: config.requestTimeout }),
    );
  },

  /** POST /cart/clear.js */
  clearCart() {
    return withRetry(() =>
      getAgent()
        .post('/cart/clear.js')
        .set({ ...config.defaultHeaders, 'Content-Type': 'application/json' })
        .timeout({ response: config.requestTimeout }),
    );
  },

  // ── Search ────────────────────────────────────────────────────────────────
  /** GET /search/suggest.json */
  searchSuggestions(query, resourceType = 'product') {
    return withRetry(() =>
      getAgent()
        .get('/search/suggest.json')
        .query({ q: query, 'resources[type]': resourceType })
        .set(config.defaultHeaders)
        .timeout({ response: config.requestTimeout }),
    );
  },

  // ── Collections ───────────────────────────────────────────────────────────
  /** GET /collections/:handle/products.json */
  getCollectionProducts(handle) {
    return withRetry(() =>
      getAgent()
        .get(`/collections/${handle}/products.json`)
        .set(config.defaultHeaders)
        .timeout({ response: config.requestTimeout }),
    );
  },

  // ── Storefront Pages ─────────────────────────────────────────────────────
  /** GET an HTML page */
  getPage(path = '/') {
    return withRetry(() =>
      getAgent()
        .get(path)
        .set({
          Accept: 'text/html,application/xhtml+xml',
          'User-Agent': config.defaultHeaders['User-Agent'],
        })
        .timeout({ response: config.requestTimeout }),
    );
  },

  // ── Analytics ─────────────────────────────────────────────────────────────
  /** POST /api/collect */
  postCollect() {
    return withRetry(() =>
      getAgent()
        .post('/api/collect')
        .set({ ...config.defaultHeaders, 'Content-Type': 'application/json' })
        .timeout({ response: config.requestTimeout }),
    );
  },

  /** POST monorail produce_batch */
  postMonorail() {
    return withRetry(() =>
      getAgent()
        .post('/.well-known/shopify/monorail/unstable/produce_batch')
        .set({ ...config.defaultHeaders, 'Content-Type': 'application/json' })
        .timeout({ response: config.requestTimeout }),
    );
  },

  /** POST monorail v1 produce */
  postMonorailV1() {
    return withRetry(() =>
      getAgent()
        .post('/.well-known/shopify/monorail/v1/produce')
        .set({ ...config.defaultHeaders, 'Content-Type': 'application/json' })
        .timeout({ response: config.requestTimeout }),
    );
  },

  /** GET checkout preloads */
  getCheckoutPreloads(locale = 'en-IN') {
    return withRetry(() =>
      getAgent()
        .get('/checkouts/internal/preloads.js')
        .query({ locale })
        .set({
          Accept: 'application/javascript',
          'User-Agent': config.defaultHeaders['User-Agent'],
        })
        .timeout({ response: config.requestTimeout }),
    );
  },

  /** GET blog atom feed */
  getBlogFeed() {
    return withRetry(() =>
      getAgent()
        .get('/blogs/news.atom')
        .set({
          Accept: 'application/atom+xml, application/xml',
          'User-Agent': config.defaultHeaders['User-Agent'],
        })
        .timeout({ response: config.requestTimeout }),
    );
  },
};

module.exports = { api, getAgent, resetAgent, createAgent, sleep };
