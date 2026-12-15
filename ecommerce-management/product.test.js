const assert = require('node:assert/strict');
const test = require('node:test');
const Product = require('./models/Product');

test('accepts a complete product with non-negative price and stock', async () => {
  const product = new Product({
    name: 'Notebook',
    category: 'Stationery',
    price: 4.5,
    stock: 12,
    description: 'A lined notebook',
  });

  await assert.doesNotReject(product.validate());
});

test('rejects negative price and stock', async () => {
  const product = new Product({
    name: 'Notebook',
    category: 'Stationery',
    price: -1,
    stock: -2,
    description: 'A lined notebook',
  });

  await assert.rejects(product.validate(), (err) => {
    assert.ok(err.errors.price);
    assert.ok(err.errors.stock);
    return true;
  });
});

test('requires the product fields', async () => {
  const product = new Product({});

  await assert.rejects(product.validate(), (err) => {
    for (const field of ['name', 'category', 'price', 'stock', 'description']) {
      assert.ok(err.errors[field]);
    }
    return true;
  });
});
