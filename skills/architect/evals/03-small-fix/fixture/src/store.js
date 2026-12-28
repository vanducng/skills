const fs = require('node:fs');
const path = require('node:path');

const FILE = path.join(__dirname, '..', 'data', 'orders.json');

function load() {
  return JSON.parse(fs.readFileSync(FILE, 'utf8'));
}

function save(data) {
  fs.writeFileSync(FILE, JSON.stringify(data, null, 2));
}

module.exports = {
  allOrders: () => load().orders,
  findOrder: id => load().orders.find(o => o.id === id),
  addOrder(order) {
    const data = load();
    data.orders.push(order);
    save(data);
    return order;
  },
  allCustomers: () => load().customers,
  findCustomer: id => load().customers.find(c => c.id === id),
};
