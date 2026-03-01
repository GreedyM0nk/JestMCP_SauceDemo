/**
 * Custom Jest Sequencer
 *
 * Ensures test suites run in a predictable order, which is critical
 * because cart tests are stateful and depend on clean cart state.
 */

const Sequencer = require('@jest/test-sequencer').default;

const ORDER = [
  'storefront',
  'products',
  'cart',
  'search',
  'collections',
  'analytics',
];

class CustomSequencer extends Sequencer {
  sort(tests) {
    return [...tests].sort((a, b) => {
      const indexA = ORDER.findIndex((dir) => a.path.includes(`/${dir}/`));
      const indexB = ORDER.findIndex((dir) => b.path.includes(`/${dir}/`));
      const rankA = indexA === -1 ? ORDER.length : indexA;
      const rankB = indexB === -1 ? ORDER.length : indexB;
      return rankA - rankB;
    });
  }
}

module.exports = CustomSequencer;
