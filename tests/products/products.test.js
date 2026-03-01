/**
 * Product API Test Suite
 *
 * Tests the /products/{handle}.js endpoint.
 * Mirrors the "Products API" folder from the Postman collection.
 */

const { api } = require('../../src/clients/apiClient');
const { PRODUCTS } = require('../../src/data/testData');
const {
  assertProductFields,
  assertVariantFields,
  assertResponseTime,
} = require('../../src/helpers/validators');
const config = require('../../src/config');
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

describe('Products API', () => {
  describe('GET /products/grey-jacket.js', () => {
    let product;
    let response;

    beforeAll(async () => {
      response = await api.getProduct(config.products.greyJacket);
      product = response.body;
    });

    test('should return 200', async () => {
      await epic('Sauce Demo Storefront');
      await feature('Products API');
      await story('Grey Jacket product details');
      await severity(Severity.BLOCKER);
      await tags('products', 'smoke', 'grey-jacket');
      await description('Validates the Grey Jacket product endpoint returns **HTTP 200**.');

      expect(response.status).toBe(200);
    });

    test('should return JSON content type', async () => {
      await epic('Sauce Demo Storefront');
      await feature('Products API');
      await story('Grey Jacket product details');
      await severity(Severity.NORMAL);
      await tags('products', 'content-type');

      expect(response.headers['content-type']).toMatch(/javascript|json/);
    });

    test('should have correct product title', async () => {
      await epic('Sauce Demo Storefront');
      await feature('Products API');
      await story('Grey Jacket product details');
      await severity(Severity.CRITICAL);
      await tags('products', 'data-integrity');
      await parameter('Expected Title', PRODUCTS.greyJacket.title);

      expect(product.title).toBe(PRODUCTS.greyJacket.title);
    });

    test('should have correct handle', async () => {
      await epic('Sauce Demo Storefront');
      await feature('Products API');
      await story('Grey Jacket product details');
      await severity(Severity.NORMAL);
      await tags('products', 'data-integrity');

      expect(product.handle).toBe(PRODUCTS.greyJacket.handle);
    });

    test('should have all required product fields', async () => {
      await epic('Sauce Demo Storefront');
      await feature('Products API');
      await story('Grey Jacket product details');
      await severity(Severity.CRITICAL);
      await tags('products', 'schema-validation');
      await description('Asserts the product contains all expected fields: `id`, `title`, `handle`, `variants`, `images`, etc.');

      assertProductFields(product);
    });

    test('should have a non-empty variants array', async () => {
      await epic('Sauce Demo Storefront');
      await feature('Products API');
      await story('Grey Jacket product details');
      await severity(Severity.CRITICAL);
      await tags('products', 'variants');

      expect(product.variants).toBeInstanceOf(Array);
      expect(product.variants.length).toBeGreaterThan(0);
    });

    test('variants should have required fields', async () => {
      await epic('Sauce Demo Storefront');
      await feature('Products API');
      await story('Grey Jacket product details');
      await severity(Severity.CRITICAL);
      await tags('products', 'variants', 'schema-validation');

      product.variants.forEach(assertVariantFields);
    });

    test('should have correct price (5500 cents / £55.00)', async () => {
      await epic('Sauce Demo Storefront');
      await feature('Products API');
      await story('Grey Jacket product details');
      await severity(Severity.CRITICAL);
      await tags('products', 'pricing');
      await parameter('Expected Price (cents)', PRODUCTS.greyJacket.price);

      expect(product.price).toBe(PRODUCTS.greyJacket.price);
    });

    test('variants should be available', async () => {
      await epic('Sauce Demo Storefront');
      await feature('Products API');
      await story('Grey Jacket product details');
      await severity(Severity.NORMAL);
      await tags('products', 'availability');

      expect(product.available).toBe(true);
    });

    test('should have at least one image', async () => {
      await epic('Sauce Demo Storefront');
      await feature('Products API');
      await story('Grey Jacket product details');
      await severity(Severity.MINOR);
      await tags('products', 'images');

      expect(product.images).toBeInstanceOf(Array);
      expect(product.images.length).toBeGreaterThan(0);
    });
  });

  describe('GET /products/noir-jacket.js (multi-variant)', () => {
    let product;
    let response;

    beforeAll(async () => {
      response = await api.getProduct(config.products.noirJacket);
      product = response.body;
    });

    test('should return 200', async () => {
      await epic('Sauce Demo Storefront');
      await feature('Products API');
      await story('Noir Jacket multi-variant product');
      await severity(Severity.BLOCKER);
      await tags('products', 'smoke', 'noir-jacket');

      expect(response.status).toBe(200);
    });

    test('should have correct product title', async () => {
      await epic('Sauce Demo Storefront');
      await feature('Products API');
      await story('Noir Jacket multi-variant product');
      await severity(Severity.CRITICAL);
      await tags('products', 'data-integrity');

      expect(product.title).toBe(PRODUCTS.noirJacket.title);
    });

    test('should have multiple variants (6 = S/M/L × Blue/Red)', async () => {
      await epic('Sauce Demo Storefront');
      await feature('Products API');
      await story('Noir Jacket multi-variant product');
      await severity(Severity.CRITICAL);
      await tags('products', 'variants', 'multi-variant');
      await description('The Noir Jacket should have exactly **6 variants**: S/M/L in Blue and Red.');
      await parameter('Expected Variants', 6);

      expect(product.variants.length).toBe(6);
    });

    test('each variant should have required fields', async () => {
      await epic('Sauce Demo Storefront');
      await feature('Products API');
      await story('Noir Jacket multi-variant product');
      await severity(Severity.CRITICAL);
      await tags('products', 'variants', 'schema-validation');

      product.variants.forEach(assertVariantFields);
    });

    test('should have at least 2 options (Size & Color)', async () => {
      await epic('Sauce Demo Storefront');
      await feature('Products API');
      await story('Noir Jacket multi-variant product');
      await severity(Severity.NORMAL);
      await tags('products', 'options');

      expect(product.options.length).toBeGreaterThanOrEqual(2);
    });

    test('should have price of 6000 (£60.00)', async () => {
      await epic('Sauce Demo Storefront');
      await feature('Products API');
      await story('Noir Jacket multi-variant product');
      await severity(Severity.CRITICAL);
      await tags('products', 'pricing');

      expect(product.price).toBe(PRODUCTS.noirJacket.price);
    });

    test('should include the S / Blue variant used in cart tests', async () => {
      await epic('Sauce Demo Storefront');
      await feature('Products API');
      await story('Noir Jacket multi-variant product');
      await severity(Severity.CRITICAL);
      await tags('products', 'variants', 'cart-dependency');
      await description('Verifies the S/Blue variant (used by Cart tests) exists and is available.');
      await parameter('Variant ID', config.variants.noirJacketSBlue);

      const sBlue = product.variants.find(
        (v) => v.id === config.variants.noirJacketSBlue,
      );
      expect(sBlue).toBeDefined();
      expect(sBlue.available).toBe(true);
    });
  });

  describe('GET /products/non-existent-product.js (404)', () => {
    test('should return 404 for a product that does not exist', async () => {
      await epic('Sauce Demo Storefront');
      await feature('Products API');
      await story('Non-existent product');
      await severity(Severity.NORMAL);
      await tags('products', 'negative', 'error-handling');
      await description('Verifies that requesting a non-existent product returns HTTP 404.');

      const start = Date.now();
      const response = await step('GET non-existent product', async () => {
        return api.getProduct('non-existent-product-xyz-9999');
      });

      await step('Assert status 404', async () => {
        expect(response.status).toBe(404);
      });

      await step('Assert response time', async () => {
        assertResponseTime(start);
      });
    });
  });

  describe('Response performance', () => {
    test('product endpoint should respond within acceptable time', async () => {
      await epic('Sauce Demo Storefront');
      await feature('Products API');
      await story('Performance');
      await severity(Severity.NORMAL);
      await tags('products', 'performance');
      await parameter('Max Response Time (ms)', config.maxApiResponseTime);

      const start = Date.now();
      await step('GET grey jacket', async () => {
        await api.getProduct(config.products.greyJacket);
      });

      await step('Assert response time within threshold', async () => {
        assertResponseTime(start, config.maxApiResponseTime);
      });
    });
  });
});
