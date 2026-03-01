/**
 * Search API Test Suite
 *
 * Tests the /search/suggest.json predictive search endpoint.
 * Mirrors the "Search API" folder from the Postman collection.
 */

const { api } = require('../../src/clients/apiClient');
const {
  assertSearchProductFields,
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

describe('Search API', () => {
  describe('Search for "jacket"', () => {
    let response;
    let products;

    beforeAll(async () => {
      response = await api.searchSuggestions('jacket', 'product');
    });

    test('should return 200', async () => {
      await epic('Sauce Demo Storefront');
      await feature('Search API');
      await story('Search for "jacket"');
      await severity(Severity.BLOCKER);
      await tags('search', 'smoke', 'status');
      await description('Verifies that a search for "jacket" returns HTTP 200.');

      expect(response.status).toBe(200);
    });

    test('should return JSON', async () => {
      await epic('Sauce Demo Storefront');
      await feature('Search API');
      await story('Search for "jacket"');
      await severity(Severity.NORMAL);
      await tags('search', 'content-type');
      await description('Validates the response content-type is JSON.');

      expect(response.headers['content-type']).toMatch(/application\/json/);
    });

    test('should have resources.results structure', async () => {
      await epic('Sauce Demo Storefront');
      await feature('Search API');
      await story('Search for "jacket"');
      await severity(Severity.CRITICAL);
      await tags('search', 'schema', 'structure');
      await description('Confirms the response has the expected `resources.results` structure.');

      expect(response.body).toHaveProperty('resources');
      expect(response.body.resources).toHaveProperty('results');
    });

    test('should find products containing "jacket"', async () => {
      await epic('Sauce Demo Storefront');
      await feature('Search API');
      await story('Search for "jacket"');
      await severity(Severity.CRITICAL);
      await tags('search', 'relevance');
      await parameter('Query', 'jacket');
      await description('All returned products should contain "jacket" in their title.');

      products = response.body.resources.results.products || [];
      expect(products.length).toBeGreaterThan(0);

      products.forEach((p) => {
        expect(p.title.toLowerCase()).toContain('jacket');
      });
    });

    test('should find both Grey and Noir jackets', async () => {
      await epic('Sauce Demo Storefront');
      await feature('Search API');
      await story('Search for "jacket"');
      await severity(Severity.CRITICAL);
      await tags('search', 'completeness');
      await description('Ensures both the Grey Fabric Jacket and Noir Leather Jacket appear in results.');

      products = response.body.resources.results.products || [];
      const titles = products.map((p) => p.title.toLowerCase());

      expect(titles.some((t) => t.includes('grey'))).toBe(true);
      expect(titles.some((t) => t.includes('noir'))).toBe(true);

      await attachJSON('Search Results', products);
    });

    test('each product should have required search fields', async () => {
      await epic('Sauce Demo Storefront');
      await feature('Search API');
      await story('Search for "jacket"');
      await severity(Severity.CRITICAL);
      await tags('search', 'schema', 'fields');
      await description('Validates every product in the search results has all required fields.');

      products = response.body.resources.results.products || [];
      products.forEach(assertSearchProductFields);
    });
  });

  describe('Search for non-existent term', () => {
    test('should return empty results for "xyznonexistent123"', async () => {
      await epic('Sauce Demo Storefront');
      await feature('Search API');
      await story('Non-existent term');
      await severity(Severity.NORMAL);
      await tags('search', 'negative', 'empty-result');
      await parameter('Query', 'xyznonexistent123');
      await description('Searching for a nonsense term should return 200 with an empty product array.');

      const response = await step('Search for "xyznonexistent123"', async () => {
        return api.searchSuggestions('xyznonexistent123', 'product');
      });

      await step('Verify empty results', async () => {
        expect(response.status).toBe(200);
        expect(response.body).toHaveProperty('resources');
        const products = response.body.resources?.results?.products || [];
        expect(products).toHaveLength(0);
      });
    });
  });

  describe('Search with empty query', () => {
    test('should handle empty query gracefully', async () => {
      await epic('Sauce Demo Storefront');
      await feature('Search API');
      await story('Empty query');
      await severity(Severity.MINOR);
      await tags('search', 'edge-case');
      await parameter('Query', '(empty)');
      await description('An empty search query should be handled gracefully (200 or 400/422).');

      const response = await step('Search with empty string', async () => {
        return api.searchSuggestions('', 'product');
      });

      expect([200, 400, 422]).toContain(response.status);
    });
  });

  describe('Partial search for "str"', () => {
    test('should find Striped Surf Top with partial query', async () => {
      await epic('Sauce Demo Storefront');
      await feature('Search API');
      await story('Partial search');
      await severity(Severity.NORMAL);
      await tags('search', 'partial', 'predictive');
      await parameter('Query', 'str');
      await description('A partial query "str" should match the Striped Surf Top via predictive search.');

      const response = await step('Search for "str"', async () => {
        return api.searchSuggestions('str', 'product');
      });

      await step('Verify Striped Surf Top found', async () => {
        expect(response.status).toBe(200);
        const products = response.body.resources?.results?.products || [];
        const titles = products.map((p) => p.title.toLowerCase());
        expect(titles.some((t) => t.includes('stripe'))).toBe(true);
      });
    });
  });

  describe('Response performance', () => {
    test('search should respond within acceptable time', async () => {
      await epic('Sauce Demo Storefront');
      await feature('Search API');
      await story('Performance');
      await severity(Severity.NORMAL);
      await tags('search', 'performance');
      await description('Search response time should be within the configured threshold.');

      const start = Date.now();
      await step('Search for "jacket"', async () => {
        await api.searchSuggestions('jacket', 'product');
      });
      assertResponseTime(start, config.maxApiResponseTime);
    });
  });
});
