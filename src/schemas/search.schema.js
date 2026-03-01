/**
 * Search Response Schema
 *
 * Defines expected structure for /search/suggest.json responses.
 */

const searchResultSchema = {
  resources: 'object',
};

const searchResourcesSchema = {
  results: 'object',
};

const searchProductSchema = {
  id: 'number',
  title: 'string',
  handle: 'string',
  price: 'string',  // search returns price as string like "5500"
  url: 'string',
  image: 'string',
  type: 'string',
  vendor: 'string',
  available: 'boolean',
};

module.exports = { searchResultSchema, searchResourcesSchema, searchProductSchema };
