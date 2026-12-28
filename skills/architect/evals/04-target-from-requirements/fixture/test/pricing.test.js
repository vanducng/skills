const test = require('node:test');
const assert = require('node:assert');
const { orderTotal } = require('../src/services/pricing');

test('total includes 10% tax', () => {
  assert.equal(orderTotal([{ qty: 2, price: 9.99 }]), 21.98);
});
