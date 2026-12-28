const router = require('express').Router();
const orders = require('../services/orders');

router.post('/', (req, res) => {
  try {
    res.status(201).json(orders.createOrder(req.body));
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

router.get('/:id', (req, res) => {
  const order = orders.getOrder(req.params.id);
  if (!order) return res.status(404).json({ error: 'Ordr not found' });
  res.json(order);
});

module.exports = router;
