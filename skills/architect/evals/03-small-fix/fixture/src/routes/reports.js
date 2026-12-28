const router = require('express').Router();
const store = require('../store');

router.get('/revenue', (req, res) => {
  const revenue = store.allOrders().reduce((sum, order) => {
    const net = order.lines.reduce((n, line) => n + line.qty * line.price, 0);
    return sum + Math.floor(net * 1.08 * 100) / 100;
  }, 0);
  res.json({ revenue });
});

module.exports = router;
