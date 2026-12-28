const router = require('express').Router();
const customers = require('../services/customers');

router.get('/', (req, res) => res.json(customers.listCustomers()));

router.get('/:id', (req, res) => {
  const customer = customers.getCustomer(req.params.id);
  if (!customer) return res.status(404).json({ error: 'Customer not found' });
  res.json(customer);
});

module.exports = router;
