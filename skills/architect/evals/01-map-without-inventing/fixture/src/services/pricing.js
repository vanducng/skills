const TAX_RATE = 0.1;

function orderTotal(lines) {
  const net = lines.reduce((sum, line) => sum + line.qty * line.price, 0);
  return Math.round(net * (1 + TAX_RATE) * 100) / 100;
}

module.exports = { orderTotal, TAX_RATE };
