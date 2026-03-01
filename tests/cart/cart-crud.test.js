/**
 * Cart CRUD Test Suite
 *
 * Tests individual cart operations: add, get, change, update, clear.
 * Uses form-urlencoded and JSON content types.
 * Mirrors the "Cart Operations (CRUD)" folder from the Postman collection.
 *
 * IMPORTANT: These tests MUST run sequentially (--runInBand) because
 * they share cart state via a persistent supertest agent (cookies).
 */

const { api, resetAgent } = require('../../src/clients/apiClient');
const { ensureCartEmpty } = require('../../src/helpers/cartHelper');
const {
  assertCartStructure,
  assertCartItemFields,
  assertCartTotalMatchesItems,
  assertResponseTime,
} = require('../../src/helpers/validators');
const config = require('../../src/config');
const { PRODUCTS, buildAddToCartPayload } = require('../../src/data/testData');
const {
  epic,
  feature,
  story,
  severity,
  Severity,
  description,
  tags,
  step,
  parameter,
  attachJSON,
} = require('../../src/helpers/allureHelper');

describe('Cart CRUD Operations', () => {
  // ── Setup ──────────────────────────────────────────────
  beforeAll(async () => {
    resetAgent(); // fresh session
    await ensureCartEmpty();
  });

  afterAll(async () => {
    await ensureCartEmpty();
  });

  // ── 1. Clear Cart (Setup) ──────────────────────────────
  test('POST /cart/clear.js → should clear the cart', async () => {
    await epic('Sauce Demo Storefront');
    await feature('Cart CRUD');
    await story('Clear cart');
    await severity(Severity.BLOCKER);
    await tags('cart', 'clear', 'smoke');
    await description('Clears the cart to establish a clean baseline state.');

    const response = await step('POST /cart/clear.js', async () => api.clearCart());

    await step('Verify response', async () => {
      expect(response.status).toBe(200);
      assertCartStructure(response.body);
      expect(response.body.item_count).toBe(0);
      expect(response.body.items).toHaveLength(0);
      expect(response.body.total_price).toBe(0);
    });
  });

  // ── 2. Get Empty Cart ──────────────────────────────────
  test('GET /cart.js → should return an empty cart', async () => {
    await epic('Sauce Demo Storefront');
    await feature('Cart CRUD');
    await story('Get cart');
    await severity(Severity.CRITICAL);
    await tags('cart', 'get', 'empty-state');
    await description('Fetches the cart and verifies it is empty with GBP currency.');

    const response = await step('GET /cart.js', async () => api.getCart());

    await step('Verify empty cart structure', async () => {
      expect(response.status).toBe(200);
      assertCartStructure(response.body);
      expect(response.body.item_count).toBe(0);
      expect(response.body.items).toEqual([]);
      expect(response.body.total_price).toBe(0);
      expect(response.body.currency).toBe('GBP');
    });
  });

  // ── 3. Add Item (form-urlencoded) ──────────────────────
  test('POST /cart/add.js (form) → should add grey jacket', async () => {
    await epic('Sauce Demo Storefront');
    await feature('Cart CRUD');
    await story('Add item to cart');
    await severity(Severity.BLOCKER);
    await tags('cart', 'add', 'form-urlencoded');
    await parameter('Variant ID', config.variants.greyJacket);
    await parameter('Product', PRODUCTS.greyJacket.title);
    await description('Adds a Grey Jacket via **form-urlencoded** POST and verifies the response.');

    const start = Date.now();
    const response = await step('POST /cart/add.js (form-encoded)', async () => {
      return api.addToCartForm(config.variants.greyJacket, 1);
    });

    await step('Verify added item', async () => {
      expect(response.status).toBe(200);
      expect(response.body).toHaveProperty('id');
      expect(response.body.variant_id).toBe(config.variants.greyJacket);
      expect(response.body.quantity).toBe(1);
      expect(response.body.product_title).toBe(PRODUCTS.greyJacket.title);
      expect(response.body.price).toBe(PRODUCTS.greyJacket.price);
    });

    await step('Assert response time', async () => {
      assertResponseTime(start);
    });
  });

  // ── 4. Add Item (JSON) ────────────────────────────────
  test('POST /cart/add.js (JSON) → should add noir jacket S/Blue', async () => {
    await epic('Sauce Demo Storefront');
    await feature('Cart CRUD');
    await story('Add item to cart');
    await severity(Severity.BLOCKER);
    await tags('cart', 'add', 'json');
    await parameter('Variant ID', config.variants.noirJacketSBlue);
    await parameter('Product', PRODUCTS.noirJacket.title);
    await description('Adds a Noir Jacket (S/Blue) via **JSON** POST.');

    const response = await step('POST /cart/add.js (JSON)', async () => {
      return api.addToCart(config.variants.noirJacketSBlue, 1);
    });

    await step('Verify added item', async () => {
      expect(response.status).toBe(200);
      expect(response.body).toHaveProperty('variant_id');
      expect(response.body.variant_id).toBe(config.variants.noirJacketSBlue);
      expect(response.body.quantity).toBe(1);
      expect(response.body.product_title).toBe(PRODUCTS.noirJacket.title);
    });
  });

  // ── 5. Add Invalid Variant ────────────────────────────
  test('POST /cart/add.js → should reject invalid variant id', async () => {
    await epic('Sauce Demo Storefront');
    await feature('Cart CRUD');
    await story('Add item to cart — Negative');
    await severity(Severity.NORMAL);
    await tags('cart', 'add', 'negative', 'error-handling');
    await parameter('Invalid Variant ID', config.variants.invalid);
    await description('Attempts to add a non-existent variant and expects 404 or 422.');

    const response = await step('POST /cart/add.js with invalid variant', async () => {
      return api.addToCart(config.variants.invalid, 1);
    });

    await step('Assert error status', async () => {
      expect([404, 422]).toContain(response.status);
    });
  });

  // ── 6. Add Zero Quantity ──────────────────────────────
  test('POST /cart/add.js → should handle zero quantity', async () => {
    await epic('Sauce Demo Storefront');
    await feature('Cart CRUD');
    await story('Add item to cart — Edge case');
    await severity(Severity.MINOR);
    await tags('cart', 'add', 'edge-case');
    await description('Tests adding an item with zero quantity — Shopify may accept (200) or reject (422).');

    const response = await step('POST /cart/add.js with qty=0', async () => {
      return api.addToCart(config.variants.greyJacket, 0);
    });

    await step('Assert acceptable status', async () => {
      expect([200, 422]).toContain(response.status);
    });
  });

  // ── 7. Get Cart with Items ────────────────────────────
  test('GET /cart.js → should return cart with items', async () => {
    await epic('Sauce Demo Storefront');
    await feature('Cart CRUD');
    await story('Get cart');
    await severity(Severity.CRITICAL);
    await tags('cart', 'get', 'populated');
    await description('Retrieves the cart containing items and validates structure, totals, and item fields.');

    const response = await step('GET /cart.js', async () => api.getCart());

    await step('Verify cart has items', async () => {
      expect(response.status).toBe(200);
      assertCartStructure(response.body);
      expect(response.body.item_count).toBeGreaterThan(0);
      expect(response.body.items.length).toBeGreaterThan(0);
      expect(response.body.total_price).toBeGreaterThan(0);
      expect(response.body.currency).toBe('GBP');
    });

    await step('Validate each line item', async () => {
      response.body.items.forEach(assertCartItemFields);
    });

    await step('Verify total matches sum of items', async () => {
      assertCartTotalMatchesItems(response.body);
    });

    await attachJSON('Cart State', response.body);
  });

  // ── 8. Change Item Quantity ───────────────────────────
  test('POST /cart/change.js → should update grey jacket qty to 2', async () => {
    await epic('Sauce Demo Storefront');
    await feature('Cart CRUD');
    await story('Change item quantity');
    await severity(Severity.CRITICAL);
    await tags('cart', 'change', 'quantity');
    await description('Uses `/cart/change.js` with a 1-based line number to update the Grey Jacket quantity to 2.');

    const greyLine = await step('Find grey jacket line number', async () => {
      const cart = await api.getCart();
      return cart.body.items.findIndex(
        (i) => i.variant_id === config.variants.greyJacket,
      ) + 1;
    });

    await parameter('Line Number', greyLine);

    const response = await step('POST /cart/change.js (line=' + greyLine + ', qty=2)', async () => {
      return api.changeCartItem(greyLine, 2);
    });

    await step('Verify updated quantity', async () => {
      expect(response.status).toBe(200);
      assertCartStructure(response.body);
      const greyItem = response.body.items.find(
        (i) => i.variant_id === config.variants.greyJacket,
      );
      expect(greyItem).toBeDefined();
      expect(greyItem.quantity).toBe(2);
    });
  });

  // ── 9. Batch Update via /cart/update.js ───────────────
  test('POST /cart/update.js → should batch-update quantities', async () => {
    await epic('Sauce Demo Storefront');
    await feature('Cart CRUD');
    await story('Batch update cart');
    await severity(Severity.CRITICAL);
    await tags('cart', 'update', 'batch');
    await description('Uses `/cart/update.js` to set Grey Jacket to 3 and Noir Jacket to 2 in one request.');

    const updates = {
      [config.variants.greyJacket]: 3,
      [config.variants.noirJacketSBlue]: 2,
    };

    await attachJSON('Update Payload', { updates });

    const response = await step('POST /cart/update.js', async () => {
      return api.updateCart(updates);
    });

    await step('Verify batch update', async () => {
      expect(response.status).toBe(200);
      assertCartStructure(response.body);

      const grey = response.body.items.find(
        (i) => i.variant_id === config.variants.greyJacket,
      );
      const noir = response.body.items.find(
        (i) => i.variant_id === config.variants.noirJacketSBlue,
      );
      expect(grey.quantity).toBe(3);
      expect(noir.quantity).toBe(2);
    });
  });

  // ── 10. Update Cart Note ──────────────────────────────
  test('POST /cart/update.js → should add a cart note', async () => {
    await epic('Sauce Demo Storefront');
    await feature('Cart CRUD');
    await story('Update cart note');
    await severity(Severity.MINOR);
    await tags('cart', 'update', 'note');
    await description('Adds a text note to the cart via `/cart/update.js`.');

    const note = 'Automated test note - Jest/Supertest';
    await parameter('Note', note);

    const response = await step('POST /cart/update.js with note', async () => {
      return api.updateCartNote(note);
    });

    await step('Verify note saved', async () => {
      expect(response.status).toBe(200);
      assertCartStructure(response.body);
      expect(response.body.note).toBe(note);
    });
  });

  // ── 11. Remove Item (set qty to 0) ────────────────────
  test('POST /cart/change.js → should remove noir jacket (qty=0)', async () => {
    await epic('Sauce Demo Storefront');
    await feature('Cart CRUD');
    await story('Remove item from cart');
    await severity(Severity.CRITICAL);
    await tags('cart', 'change', 'remove');
    await description('Removes the Noir Jacket by setting its quantity to 0 via `/cart/change.js`.');

    const noirIndex = await step('Find noir jacket line number', async () => {
      const cart = await api.getCart();
      return cart.body.items.findIndex(
        (i) => i.variant_id === config.variants.noirJacketSBlue,
      ) + 1; // 1-based line number
    });

    // If noir item exists, remove it
    if (noirIndex > 0) {
      const response = await step('POST /cart/change.js (qty=0)', async () => {
        return api.changeCartItem(noirIndex, 0);
      });

      await step('Verify noir jacket removed', async () => {
        expect(response.status).toBe(200);
        assertCartStructure(response.body);
        const noirAfter = response.body.items.find(
          (i) => i.variant_id === config.variants.noirJacketSBlue,
        );
        expect(noirAfter).toBeUndefined();
      });
    }
  });

  // ── 12. Final Clear ───────────────────────────────────
  test('POST /cart/clear.js → should clear cart completely', async () => {
    await epic('Sauce Demo Storefront');
    await feature('Cart CRUD');
    await story('Clear cart');
    await severity(Severity.CRITICAL);
    await tags('cart', 'clear', 'teardown');
    await description('Clears the cart completely as final teardown step.');

    const response = await step('POST /cart/clear.js', async () => api.clearCart());

    await step('Verify cart is empty', async () => {
      expect(response.status).toBe(200);
      expect(response.body.item_count).toBe(0);
      expect(response.body.items).toHaveLength(0);
      expect(response.body.total_price).toBe(0);
    });
  });
});
