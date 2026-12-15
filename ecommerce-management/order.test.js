const assert = require('node:assert/strict');
const test = require('node:test');
const mongoose = require('mongoose');
const Order = require('./models/Order');

test('accepts an order with product details and defaults status and date', async () => {
  const order = new Order({
    username: 'student',
    products: [{
      productId: new mongoose.Types.ObjectId(),
      name: 'Laptop',
      price: 45000,
      quantity: 1,
    }],
    totalAmount: 45000,
  });

  await assert.doesNotReject(order.validate());
  assert.equal(order.orderStatus, 'pending');
  assert.ok(order.orderDate instanceof Date);
});

test('rejects orders without a username or product details', async () => {
  const order = new Order({
    username: ' ',
    products: [],
    totalAmount: 0,
  });

  await assert.rejects(order.validate(), (err) => {
    assert.ok(err.errors.username);
    assert.ok(err.errors.products);
    return true;
  });
});
