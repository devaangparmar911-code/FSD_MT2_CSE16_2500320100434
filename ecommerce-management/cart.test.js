const assert = require('node:assert/strict');
const test = require('node:test');
const mongoose = require('mongoose');
const Cart = require('./models/Cart');

test('accepts a cart item with a product reference and whole-number quantity', async () => {
  const cartItem = new Cart({
    username: 'student',
    productId: new mongoose.Types.ObjectId(),
    quantity: 2,
  });

  await assert.doesNotReject(cartItem.validate());
  assert.ok(cartItem.addedAt instanceof Date);
});

test('requires a username, product reference, and positive whole-number quantity', async () => {
  const cartItem = new Cart({
    username: ' ',
    quantity: 0.5,
  });

  await assert.rejects(cartItem.validate(), (err) => {
    assert.ok(err.errors.username);
    assert.ok(err.errors.productId);
    assert.ok(err.errors.quantity);
    return true;
  });
});
