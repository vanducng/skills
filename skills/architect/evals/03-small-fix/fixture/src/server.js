const express = require('express');

const app = express();
app.use(express.json());
app.use('/orders', require('./routes/orders'));
app.use('/customers', require('./routes/customers'));
app.use('/reports', require('./routes/reports'));

app.listen(process.env.PORT || 3000);
