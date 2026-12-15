const express = require('express');
const productRoutes = require('./routes/productRoutes');

const app = express();

app.use(express.json({ limit: '100kb' }));
app.use('/api/products', productRoutes);

app.use((req, res) => {
  res.status(404).json({ message: 'Route not found' });
});

app.use((err, req, res, next) => {
  if (err.type === 'entity.parse.failed') {
    return res.status(400).json({ message: 'Request body contains invalid JSON' });
  }

  console.error(err);
  return res.status(500).json({ message: 'Internal server error' });
});

module.exports = app;
