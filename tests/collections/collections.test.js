/**
 * Collections API Test Suite
 *
 * Tests the /collections/{handle}/products.json endpoint.
 * Mirrors the "Collections API" folder from the Postman collection.
 */

const { api } = require('../../src/clients/apiClient');
const {
  assertCollectionProductFields,
  assertResponseTime,
} = require('../../src/helpers/validators');
const { ALL_PRODUCT_TITLES, STORE } = require('../../src/data/testData');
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

describe('Collections API', () => {
  describe('GET /collections/all/products.json', () => {
    let response;
    let products;

    beforeAll(async () => {
      response = await api.getCollectionProducts(config.collections.all);
    });

    test('should return 200', async () => {
      await epic('Sauce Demo Storefront');
      await feature('Collections API');
      await story('All Products Collection');
      await severity(Severity.BLOCKER);
      await tags('collections', 'smoke', 'status');
      await description('GET /collections/all/products.json should return HTTP 200.');

      expect(response.status).toBe(200);
    });

    test('should return JSON', async () => {
      await epic('Sauce Demo Storefront');
      await feature('Collections API');
      await story('All Products Collection');
      await severity(Severity.NORMAL);
      await tags('collections', 'content-type');
      await description('Response content-type should be JSON.');

      expect(response.headers['content-type']).toMatch(/application\/json/);
    });

    test('should have products array', async () => {
      await epic('Sauce Demo Storefront');
      await feature('Collections API');
      await story('All Products Collection');
      await severity(Severity.CRITICAL);
      await tags('collections', 'schema', 'structure');
      await description('Response body should contain a `products` property that is an array.');

      expect(response.body).toHaveProperty('products');
      expect(response.body.products).toBeInstanceOf(Array);
      products = response.body.products;
    });

    test(`should contain all ${STORE.totalProducts} products`, async () => {
      await epic('Sauce Demo Storefront');
      await feature('Collections API');
      await story('All Products Collection');
      await severity(Severity.CRITICAL);
      await tags('collections', 'completeness');
      await parameter('Expected Count', STORE.totalProducts);
      await description(`The "all" collection should contain exactly ${STORE.totalProducts} products.`);

      products = response.body.products;
      expect(products.length).toBe(STORE.totalProducts);
    });

    test('should include all expected product titles', async () => {
      await epic('Sauce Demo Storefront');
      await feature('Collections API');
      await story('All Products Collection');
      await severity(Severity.CRITICAL);
      await tags('collections', 'data-integrity');
      await description('Verifies all known product titles appear in the collection response.');

      products = response.body.products;
      const titles = products.map((p) => p.title);

      ALL_PRODUCT_TITLES.forEach((expectedTitle) => {
        expect(titles).toContain(expectedTitle);
      });

      await attachJSON('Product Titles', titles);
    });

    test('each product should have required fields', async () => {
      await epic('Sauce Demo Storefront');
      await feature('Collections API');
      await story('All Products Collection');
      await severity(Severity.CRITICAL);
      await tags('collections', 'schema', 'fields');
      await description('Every product in the collection must have all required fields.');

      products = response.body.products;
      products.forEach(assertCollectionProductFields);
    });

    test('each product should have at least one variant', async () => {
      await epic('Sauce Demo Storefront');
      await feature('Collections API');
      await story('All Products Collection');
      await severity(Severity.CRITICAL);
      await tags('collections', 'variants');
      await description('Every product must have a non-empty variants array.');

      products = response.body.products;
      products.forEach((p) => {
        expect(p.variants).toBeInstanceOf(Array);
        expect(p.variants.length).toBeGreaterThan(0);
      });
    });
  });

  describe('GET /collections/frontpage/products.json', () => {
    let response;

    beforeAll(async () => {
      response = await api.getCollectionProducts(config.collections.frontpage);
    });

    test('should return 200', async () => {
      await epic('Sauce Demo Storefront');
      await feature('Collections API');
      await story('Frontpage Collection');
      await severity(Severity.BLOCKER);
      await tags('collections', 'frontpage', 'status');
      await description('The frontpage collection should return HTTP 200.');

      expect(response.status).toBe(200);
    });

    test('should have a non-empty products array', async () => {
      await epic('Sauce Demo Storefront');
      await feature('Collections API');
      await story('Frontpage Collection');
      await severity(Severity.CRITICAL);
      await tags('collections', 'frontpage');
      await description('The frontpage collection should contain at least one product.');

      expect(response.body.products).toBeInstanceOf(Array);
      expect(response.body.products.length).toBeGreaterThan(0);
    });

    test('should include featured products (jackets & striped top)', async () => {
      await epic('Sauce Demo Storefront');
      await feature('Collections API');
      await story('Frontpage Collection');
      await severity(Severity.NORMAL);
      await tags('collections', 'frontpage', 'featured');
      await description('The frontpage should feature at least one jacket or the striped surf top.');

      const titles = response.body.products.map((p) => p.title.toLowerCase());

      const hasJacketOrTop = titles.some(
        (t) =>
          t.includes('jacket') || t.includes('stripe') || t.includes('surf'),
      );
      expect(hasJacketOrTop).toBe(true);
    });
  });

  describe('GET /collections/non-existent-collection/products.json', () => {
    test('should return empty products for a non-existent collection', async () => {
      await epic('Sauce Demo Storefront');
      await feature('Collections API');
      await story('Non-existent Collection');
      await severity(Severity.NORMAL);
      await tags('collections', 'negative', 'edge-case');
      await parameter('Collection', config.collections.nonExistent);
      await description('A non-existent collection handle should return 200 with an empty products array.');

      const start = Date.now();
      const response = await step('GET non-existent collection', async () => {
        return api.getCollectionProducts(config.collections.nonExistent);
      });

      await step('Verify empty or 404', async () => {
        expect([200, 404]).toContain(response.status);
        if (response.status === 200) {
          expect(response.body.products).toHaveLength(0);
        }
      });

      assertResponseTime(start);
    });
  });

  describe('Response performance', () => {
    test('collection endpoint should respond within acceptable time', async () => {
      await epic('Sauce Demo Storefront');
      await feature('Collections API');
      await story('Performance');
      await severity(Severity.NORMAL);
      await tags('collections', 'performance');
      await description('The collections endpoint should respond within the configured time threshold.');

      const start = Date.now();
      await step('GET /collections/all/products.json', async () => {
        await api.getCollectionProducts(config.collections.all);
      });
      assertResponseTime(start, config.maxApiResponseTime);
    });
  });
});
