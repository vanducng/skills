const store = require('../store');

module.exports = {
  listCustomers: () => store.allCustomers(),
  getCustomer: id => store.findCustomer(id),
};
