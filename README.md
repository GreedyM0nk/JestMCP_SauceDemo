# Sauce Demo Shopify – API Test Framework

Automated API testing framework for the [Sauce Demo Shopify](https://sauce-demo.myshopify.com/) storefront, built with **Node.js**, **Jest**, and **Supertest**.

## Architecture

```
api-test-framework/
├── src/
│   ├── config/           # Environment-based configuration
│   ├── clients/          # Supertest API client (Facade pattern)
│   ├── data/             # Test data constants & factories
│   ├── helpers/          # Cart helpers, validators
│   └── schemas/          # Response structure schemas
├── tests/
│   ├── setup.js          # Global test setup
│   ├── sequencer.js      # Custom test execution order
│   ├── storefront/       # Page accessibility tests
│   ├── products/         # Product API tests
│   ├── cart/             # Cart CRUD & E2E workflow tests
│   ├── search/           # Search suggestion tests
│   ├── collections/      # Collection listing tests
│   └── analytics/        # Telemetry endpoint tests
├── .env                  # Environment variables (not committed)
├── jest.config.js        # Jest configuration
└── package.json
```

## Design Patterns

| Pattern | Usage |
|---------|-------|
| **Facade** | `apiClient.js` wraps Supertest with domain-specific methods |
| **Object Mother** | `testData.js` provides pre-built test data and factories |
| **Singleton** | Shared `supertest.agent()` maintains cookies across requests |
| **Custom Sequencer** | Controls test suite execution order for stateful tests |

## Getting Started

### Prerequisites
- Node.js ≥ 18

### Install
```bash
cd api-test-framework
npm install
```

### Configure
Copy `.env.example` to `.env` (already pre-configured for Sauce Demo):
```bash
cp .env.example .env
```

### Run Tests
```bash
# Run all tests (sequential — required for cart tests)
npm test

# Verbose output
npm run test:verbose

# With coverage report
npm run test:coverage

# Run a specific suite
npm run test:products
npm run test:cart
npm run test:search
npm run test:collections
npm run test:analytics
npm run test:storefront
```

## Test Suites

| Suite | Tests | Description |
|-------|-------|-------------|
| Storefront Pages | 11 | Validates key pages return HTTP 200 |
| Products API | 14 | Product detail endpoint, multi-variant validation, 404 handling |
| Cart CRUD | 12 | Individual cart operations: add, get, change, update, clear |
| Cart E2E | 7 | Full shopping lifecycle: add → verify totals → update → remove → clear |
| Search API | 7 | Predictive search: keywords, empty results, partial matches |
| Collections API | 8 | Collection listing, product counts, frontpage, 404 handling |
| Analytics | 7 | Telemetry endpoints: collect, monorail, checkout preloads, blog feed |

**Total: ~66 test cases**

## Key Technical Details

- **Prices are in cents**: £55.00 = `5500`, £60.00 = `6000`
- **Currency**: GBP
- **Cart tests are stateful**: Must run with `--runInBand` (sequential)
- **Session persistence**: `supertest.agent()` maintains Shopify cart cookies
- **Response time assertions**: Configurable via `MAX_RESPONSE_TIME` and `MAX_API_RESPONSE_TIME` in `.env`

## API Endpoints Tested

| Endpoint | Method | Purpose |
|----------|--------|---------|
| `/products/{handle}.js` | GET | Product details (JSON) |
| `/cart.js` | GET | Current cart state |
| `/cart/add.js` | POST | Add item to cart |
| `/cart/change.js` | POST | Change line item quantity |
| `/cart/update.js` | POST | Batch update / add note |
| `/cart/clear.js` | POST | Clear all items |
| `/search/suggest.json` | GET | Predictive search |
| `/collections/{handle}/products.json` | GET | Collection products |
| `/a/c` | POST | Analytics collect |
| `/.well-known/shopify/monorail` | POST | Batch telemetry |
| `/a/sp/1` | POST | Monorail v1 event |
| `/checkouts/internal/preloads.js` | GET | Checkout preload JS |
| `/blogs/news.atom` | GET | Blog Atom feed |
