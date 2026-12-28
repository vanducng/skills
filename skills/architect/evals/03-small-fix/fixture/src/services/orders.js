const store = require('../store');
const { orderTotal } = require('./pricing');

function createOrder({ customerId, lines }) {
  if (!store.findCustomer(customerId)) throw new Error('unknown customer');
  const order = { id: `o${Date.now()}`, customerId, lines, total: orderTotal(lines) };
  return store.addOrder(order);
}

function getOrder(id) {
  return store.findOrder(id);
}

module.exports = { createOrder, getOrder };
