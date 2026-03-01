/**
 * Analytics & Telemetry Test Suite
 *
 * Tests Shopify's internal analytics and tracking endpoints.
 * These endpoints are used by the storefront for telemetry.
 * Mirrors the "Analytics & Telemetry" folder from the Postman collection.
 */

const { api } = require('../../src/clients/apiClient');
const { assertResponseTime } = require('../../src/helpers/validators');
const {
  epic,
  feature,
  story,
  severity,
  Severity,
  description,
  tags,
  step,
  attachText,
} = require('../../src/helpers/allureHelper');

describe('Analytics & Telemetry', () => {
  describe('POST /a/c (Collect API)', () => {
    test('should accept analytics collect request', async () => {
      await epic('Sauce Demo Storefront');
      await feature('Analytics & Telemetry');
      await story('Collect API');
      await severity(Severity.MINOR);
      await tags('analytics', 'collect', 'telemetry');
      await description('POST /a/c should accept an analytics collect request (200 or 204).');

      const start = Date.now();
      const response = await step('POST /a/c', async () => {
        return api.postCollect();
      });

      await step('Verify accepted status', async () => {
        expect([200, 204]).toContain(response.status);
      });

      assertResponseTime(start);
    });
  });

  describe('POST /.well-known/shopify/monorail (Batch Telemetry)', () => {
    test('should accept monorail batch telemetry', async () => {
      await epic('Sauce Demo Storefront');
      await feature('Analytics & Telemetry');
      await story('Monorail Batch');
      await severity(Severity.MINOR);
      await tags('analytics', 'monorail', 'batch', 'telemetry');
      await description('POST /.well-known/shopify/monorail should accept batch telemetry (200/204/400).');

      const start = Date.now();
      const response = await step('POST monorail batch', async () => {
        return api.postMonorail();
      });

      await step('Verify accepted or rejected status', async () => {
        // Monorail returns 200/204 for valid payloads, 400 for insufficient schema
        expect([200, 204, 400]).toContain(response.status);
      });

      assertResponseTime(start);
    });
  });

  describe('POST /a/sp/1 (Monorail Producer v1)', () => {
    test('should accept monorail v1 telemetry event', async () => {
      await epic('Sauce Demo Storefront');
      await feature('Analytics & Telemetry');
      await story('Monorail V1');
      await severity(Severity.MINOR);
      await tags('analytics', 'monorail', 'v1', 'telemetry');
      await description('POST /a/sp/1 should accept monorail v1 telemetry events (200/204/400).');

      const start = Date.now();
      const response = await step('POST /a/sp/1', async () => {
        return api.postMonorailV1();
      });

      await step('Verify accepted or rejected status', async () => {
        expect([200, 204, 400]).toContain(response.status);
      });

      assertResponseTime(start);
    });
  });

  describe('GET /checkouts/internal/preloads.js', () => {
    test('should return checkout preload JavaScript', async () => {
      await epic('Sauce Demo Storefront');
      await feature('Analytics & Telemetry');
      await story('Checkout Preloads');
      await severity(Severity.NORMAL);
      await tags('checkout', 'preloads', 'javascript');
      await description('GET /checkouts/internal/preloads.js should return JavaScript content with 200 status.');

      const response = await step('GET checkout preloads', async () => {
        return api.getCheckoutPreloads('en');
      });

      await step('Verify status 200', async () => {
        expect(response.status).toBe(200);
      });

      await step('Verify JavaScript content type', async () => {
        const contentType = response.headers['content-type'] || '';
        const isJS =
          contentType.includes('javascript') ||
          contentType.includes('text/plain') ||
          contentType.includes('text/html');
        expect(isJS).toBe(true);
      });
    });

    test('should have non-empty response body', async () => {
      await epic('Sauce Demo Storefront');
      await feature('Analytics & Telemetry');
      await story('Checkout Preloads');
      await severity(Severity.NORMAL);
      await tags('checkout', 'preloads', 'body');
      await description('Checkout preloads response body should not be empty.');

      const response = await step('GET checkout preloads', async () => {
        return api.getCheckoutPreloads('en');
      });

      await step('Verify body is non-empty', async () => {
        expect(response.text.length).toBeGreaterThan(0);
      });
    });
  });

  describe('GET /blogs/news.atom (Blog Feed)', () => {
    test('should return Atom XML feed', async () => {
      await epic('Sauce Demo Storefront');
      await feature('Analytics & Telemetry');
      await story('Blog Feed');
      await severity(Severity.NORMAL);
      await tags('blog', 'atom', 'xml', 'feed');
      await description('GET /blogs/news.atom should return an Atom/XML feed with 200 status.');

      const response = await step('GET /blogs/news.atom', async () => {
        return api.getBlogFeed();
      });

      await step('Verify status 200', async () => {
        expect(response.status).toBe(200);
      });

      await step('Verify XML/Atom content type', async () => {
        const contentType = response.headers['content-type'] || '';
        const isXML =
          contentType.includes('xml') ||
          contentType.includes('atom') ||
          contentType.includes('text/');
        expect(isXML).toBe(true);
      });
    });

    test('should contain valid XML/Atom structure', async () => {
      await epic('Sauce Demo Storefront');
      await feature('Analytics & Telemetry');
      await story('Blog Feed');
      await severity(Severity.NORMAL);
      await tags('blog', 'atom', 'xml', 'structure');
      await description('The blog feed should contain basic XML/Atom structure tags.');

      const response = await step('GET /blogs/news.atom', async () => {
        return api.getBlogFeed();
      });
      const body = response.text;

      await step('Verify XML structure', async () => {
        expect(body).toMatch(/<feed|<\?xml/i);
      });

      await attachText('Feed snippet (first 500 chars)', body.substring(0, 500));
    });

    test('should contain the store name', async () => {
      await epic('Sauce Demo Storefront');
      await feature('Analytics & Telemetry');
      await story('Blog Feed');
      await severity(Severity.MINOR);
      await tags('blog', 'atom', 'store-name');
      await description('The blog feed title should reference "Sauce".');

      const response = await step('GET /blogs/news.atom', async () => {
        return api.getBlogFeed();
      });

      await step('Verify store name in feed', async () => {
        expect(response.text.toLowerCase()).toContain('sauce');
      });
    });
  });
});
