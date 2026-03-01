/**
 * Cart End-to-End Workflow Test Suite
 *
 * Simulates a full shopping cart lifecycle:
 *   1. Clear cart
 *   2. Add Grey Jacket ×2
 *   3. Add Noir Jacket S/Blue ×1
 *   4. Verify totals (3 items, 2 line items, £170.00)
 *   5. Update Grey Jacket qty to 1 → verify £115.00
 *   6. Remove Noir Jacket → verify 1 item, £55.00
 *   7. Clear cart → verify empty
 *
 * Mirrors the "Cart E2E Workflow" folder from the Postman collection.
 *
 * IMPORTANT: Tests run sequentially and depend on prior state.
 */

const { api, resetAgent } = require('../../src/clients/apiClient');
const { ensureCartEmpty } = require('../../src/helpers/cartHelper');
const {
  assertCartStructure,
  assertCartItemFields,
  assertCartTotalMatchesItems,
} = require('../../src/helpers/validators');
const config = require('../../src/config');
const { PRODUCTS } = require('../../src/data/testData');
const {
  epic,
  feature,
  story,
  severity,
  Severity,
  description,
  tags,
  step,
  attachJSON,
} = require('../../src/helpers/allureHelper');

describe('Cart E2E Workflow', () => {
  beforeAll(async () => {
    resetAgent(); // fresh session for clean cookies
  });

  // ── Step 1: Clear cart ─────────────────────────────────
  test('Step 1: Clear cart to ensure clean state', async () => {
    await epic('Sauce Demo Storefront');
    await feature('Cart E2E Workflow');
    await story('Step 1 — Clear cart');
    await severity(Severity.CRITICAL);
    await tags('cart', 'e2e', 'clear', 'setup');
    await description('Clears the cart to establish a pristine baseline before the E2E workflow begins.');

    const response = await step('POST /cart/clear.js', async () => api.clearCart());

    await step('Verify cart is empty', async () => {
      expect(response.status).toBe(200);
      assertCartStructure(response.body);
      expect(response.body.item_count).toBe(0);
      expect(response.body.total_price).toBe(0);
    });
  });

  // ── Step 2: Add Grey Jacket ×2 ─────────────────────────
  test('Step 2: Add Grey Fabric Jacket ×2', async () => {
    await epic('Sauce Demo Storefront');
    await feature('Cart E2E Workflow');
    await story('Step 2 — Add Grey Jacket ×2');
    await severity(Severity.CRITICAL);
    await tags('cart', 'e2e', 'add');
    await description('Adds 2× Grey Fabric Jacket (£55 each) and verifies via GET /cart.js.');

    await step('POST /cart/add.js (Grey Jacket ×2)', async () => {
      const response = await api.addToCart(config.variants.greyJacket, 2);
      expect(response.status).toBe(200);
    });

    const cart = await step('GET /cart.js — verify item added', async () => {
      return api.getCart();
    });

    await step('Assert Grey Jacket in cart with qty 2', async () => {
      const greyItem = cart.body.items.find(
        (i) => i.variant_id === config.variants.greyJacket,
      );
      expect(greyItem).toBeDefined();
      expect(greyItem.quantity).toBe(2);
      expect(greyItem.price).toBe(PRODUCTS.greyJacket.price); // 5500
    });
  });

  // ── Step 3: Add Noir Jacket S/Blue ×1 ──────────────────
  test('Step 3: Add Noir Leather Jacket (S/Blue) ×1', async () => {
    await epic('Sauce Demo Storefront');
    await feature('Cart E2E Workflow');
    await story('Step 3 — Add Noir Jacket ×1');
    await severity(Severity.CRITICAL);
    await tags('cart', 'e2e', 'add');
    await description('Adds 1× Noir Leather Jacket S/Blue (£60) and verifies via GET /cart.js.');

    await step('POST /cart/add.js (Noir Jacket ×1)', async () => {
      const response = await api.addToCart(config.variants.noirJacketSBlue, 1);
      expect(response.status).toBe(200);
    });

    const cart = await step('GET /cart.js — verify item added', async () => {
      return api.getCart();
    });

    await step('Assert Noir Jacket in cart with qty 1', async () => {
      const noirItem = cart.body.items.find(
        (i) => i.variant_id === config.variants.noirJacketSBlue,
      );
      expect(noirItem).toBeDefined();
      expect(noirItem.quantity).toBe(1);
      expect(noirItem.price).toBe(PRODUCTS.noirJacket.price); // 6000
    });
  });

  // ── Step 4: Verify totals ──────────────────────────────
  test('Step 4: Verify cart totals (3 items, £170.00)', async () => {
    await epic('Sauce Demo Storefront');
    await feature('Cart E2E Workflow');
    await story('Step 4 — Verify totals');
    await severity(Severity.BLOCKER);
    await tags('cart', 'e2e', 'totals', 'pricing');
    await description('Validates 3 items across 2 line items. Expected total: (2×£55)+(1×£60) = £170.00.');

    const response = await step('GET /cart.js', async () => api.getCart());

    await step('Verify item count and line items', async () => {
      expect(response.status).toBe(200);
      assertCartStructure(response.body);
      const { body: cart } = response;
      expect(cart.item_count).toBe(3);
      expect(cart.items).toHaveLength(2);
    });

    await step('Verify total price = £170.00 (17000 pence)', async () => {
      expect(response.body.total_price).toBe(17000);
      expect(response.body.currency).toBe('GBP');
    });

    await step('Validate line item fields', async () => {
      response.body.items.forEach(assertCartItemFields);
    });

    await step('Verify calculated total matches', async () => {
      assertCartTotalMatchesItems(response.body);
    });

    await attachJSON('Cart Snapshot', response.body);
  });

  // ── Step 5: Update Grey Jacket qty to 1 ────────────────
  test('Step 5: Update Grey Jacket quantity to 1 → £115.00', async () => {
    await epic('Sauce Demo Storefront');
    await feature('Cart E2E Workflow');
    await story('Step 5 — Update quantity');
    await severity(Severity.CRITICAL);
    await tags('cart', 'e2e', 'update', 'pricing');
    await description('Reduces Grey Jacket quantity to 1. Expected total: (1×£55)+(1×£60) = £115.00.');

    const updates = { [config.variants.greyJacket]: 1 };
    const response = await step('POST /cart/update.js', async () => {
      return api.updateCart(updates);
    });

    await step('Verify Grey Jacket qty = 1', async () => {
      expect(response.status).toBe(200);
      assertCartStructure(response.body);
      const greyItem = response.body.items.find(
        (i) => i.variant_id === config.variants.greyJacket,
      );
      expect(greyItem.quantity).toBe(1);
    });

    await step('Verify total = £115.00 (11500 pence)', async () => {
      expect(response.body.item_count).toBe(2);
      expect(response.body.total_price).toBe(11500);
    });
  });

  // ── Step 6: Remove Noir Jacket ─────────────────────────
  test('Step 6: Remove Noir Jacket → 1 item, £55.00', async () => {
    await epic('Sauce Demo Storefront');
    await feature('Cart E2E Workflow');
    await story('Step 6 — Remove item');
    await severity(Severity.CRITICAL);
    await tags('cart', 'e2e', 'remove', 'pricing');
    await description('Removes Noir Jacket by setting qty=0. Expected: 1 item, £55.00.');

    const updates = { [config.variants.noirJacketSBlue]: 0 };
    const response = await step('POST /cart/update.js (Noir → 0)', async () => {
      return api.updateCart(updates);
    });

    await step('Verify Noir Jacket removed', async () => {
      expect(response.status).toBe(200);
      assertCartStructure(response.body);
      const noirItem = response.body.items.find(
        (i) => i.variant_id === config.variants.noirJacketSBlue,
      );
      expect(noirItem).toBeUndefined();
    });

    await step('Verify final state: 1 item, £55.00', async () => {
      expect(response.body.item_count).toBe(1);
      expect(response.body.items).toHaveLength(1);
      expect(response.body.total_price).toBe(5500);
    });
  });

  // ── Step 7: Final clear ────────────────────────────────
  test('Step 7: Clear cart → verify empty', async () => {
    await epic('Sauce Demo Storefront');
    await feature('Cart E2E Workflow');
    await story('Step 7 — Final clear');
    await severity(Severity.CRITICAL);
    await tags('cart', 'e2e', 'clear', 'teardown');
    await description('Clears the cart completely at the end of the E2E workflow.');

    const response = await step('POST /cart/clear.js', async () => api.clearCart());

    await step('Verify cart is empty', async () => {
      expect(response.status).toBe(200);
      assertCartStructure(response.body);
      expect(response.body.item_count).toBe(0);
      expect(response.body.items).toHaveLength(0);
      expect(response.body.total_price).toBe(0);
    });
  });
});
