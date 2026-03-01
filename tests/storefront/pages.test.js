/**
 * Storefront Pages Test Suite
 *
 * Validates that key storefront pages return HTTP 200.
 * Mirrors the "Storefront & Pages" folder from the Postman collection.
 */

const { api } = require('../../src/clients/apiClient');
const { assertResponseTime } = require('../../src/helpers/validators');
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
  attachResponse,
} = require('../../src/helpers/allureHelper');

describe('Storefront Pages', () => {
  const pages = [
    { name: 'Home Page',       path: '/' },
    { name: 'Product Page',    path: `/products/${config.products.greyJacket}` },
    { name: 'Collection Page', path: '/collections/all' },
    { name: 'Cart Page',       path: '/cart' },
    { name: 'Search Page',     path: '/search?q=jacket' },
    { name: 'Blog Page',       path: '/blogs/news' },
    { name: 'Login Page',      path: '/account/login' },
    { name: 'Register Page',   path: '/account/register' },
  ];

  test.each(pages)('$name ($path) should return 200', async ({ name, path }) => {
    await epic('Sauce Demo Storefront');
    await feature('Page Availability');
    await story(`${name} loads successfully`);
    await severity(Severity.BLOCKER);
    await tags('storefront', 'smoke', 'availability');
    await parameter('Page', name);
    await parameter('Path', path);
    await description(
      `Verifies that **${name}** (\`${path}\`) returns HTTP 200 and a non-empty body.`,
    );

    const start = Date.now();
    const response = await step('Send GET request', async () => {
      return api.getPage(path);
    });

    await step('Assert status 200', async () => {
      expect(response.status).toBe(200);
    });

    await step('Assert non-empty body', async () => {
      expect(response.text.length).toBeGreaterThan(0);
    });

    await step('Assert response time within threshold', async () => {
      assertResponseTime(start);
    });
  });

  test('should return HTML content type for the home page', async () => {
    await epic('Sauce Demo Storefront');
    await feature('Page Availability');
    await story('Home page returns HTML');
    await severity(Severity.NORMAL);
    await tags('storefront', 'content-type');
    await description('Verifies the home page responds with `text/html` content type.');

    const response = await step('GET /', async () => api.getPage('/'));

    await step('Assert content-type is text/html', async () => {
      expect(response.headers['content-type']).toMatch(/text\/html/);
    });
  });

  test('non-existent page should return 404', async () => {
    await epic('Sauce Demo Storefront');
    await feature('Page Availability');
    await story('Non-existent page returns 404');
    await severity(Severity.NORMAL);
    await tags('storefront', 'negative', 'error-handling');
    await description('Verifies that a non-existent page returns HTTP 404.');

    const response = await step('GET /pages/does-not-exist-12345', async () => {
      return api.getPage('/pages/does-not-exist-12345');
    });

    await step('Assert status 404', async () => {
      expect(response.status).toBe(404);
    });
  });
});
