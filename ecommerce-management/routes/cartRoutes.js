const express = require('express');
const mongoose = require('mongoose');
const Cart = require('../models/Cart');
const Product = require('../models/Product');

const router = express.Router();
const addableFields = ['username', 'productId', 'quantity'];

function isValidCartId(id) {
  return mongoose.isValidObjectId(id);
}

function isValidAddRequest(body) {
  return body
    && typeof body === 'object'
    && !Array.isArray(body)
    && Object.keys(body).length === addableFields.length
    && Object.keys(body).every((key) => addableFields.includes(key))
    && typeof body.username === 'string'
    && body.username.trim().length > 0
    && mongoose.isValidObjectId(body.productId)
    && Number.isInteger(body.quantity)
    && body.quantity > 0;
}

router.post('/', async (req, res, next) => {
  if (!isValidAddRequest(req.body)) {
    return res.status(400).json({
      message: 'Provide username, a valid productId, and a positive whole-number quantity',
    });
  }

  try {
    const product = await Product.findById(req.body.productId);
    if (!product) {
      return res.status(404).json({ message: 'Product not found' });
    }

    if (req.body.quantity > product.stock) {
      return res.status(400).json({ message: 'Quantity exceeds available product stock' });
    }

    const cartItem = await Cart.create({
      username: req.body.username.trim(),
      productId: product._id,
      quantity: req.body.quantity,
    });
    await cartItem.populate('productId');
    return res.status(201).json(cartItem);
  } catch (err) {
    if (err instanceof mongoose.Error.ValidationError || err instanceof mongoose.Error.CastError) {
      return res.status(400).json({ message: err.message });
    }

    return next(err);
  }
});

router.get('/:userName', async (req, res, next) => {
  try {
    const cartItems = await Cart.find({ username: req.params.userName }).populate('productId');
    return res.json(cartItems);
  } catch (err) {
    return next(err);
  }
});

router.put('/:id', async (req, res, next) => {
  if (!isValidCartId(req.params.id)) {
    return res.status(400).json({ message: 'Invalid cart item ID' });
  }

  if (!req.body || typeof req.body !== 'object' || Array.isArray(req.body)
    || Object.keys(req.body).length !== 1
    || !Object.prototype.hasOwnProperty.call(req.body, 'quantity')
    || !Number.isInteger(req.body.quantity)
    || req.body.quantity < 1) {
    return res.status(400).json({ message: 'Provide a positive whole-number quantity' });
  }

  try {
    const cartItem = await Cart.findById(req.params.id);
    if (!cartItem) {
      return res.status(404).json({ message: 'Cart item not found' });
    }

    const product = await Product.findById(cartItem.productId);
    if (!product) {
      return res.status(404).json({ message: 'Product not found' });
    }

    if (req.body.quantity > product.stock) {
      return res.status(400).json({ message: 'Quantity exceeds available product stock' });
    }

    cartItem.quantity = req.body.quantity;
    await cartItem.save();
    await cartItem.populate('productId');
    return res.json(cartItem);
  } catch (err) {
    if (err instanceof mongoose.Error.ValidationError || err instanceof mongoose.Error.CastError) {
      return res.status(400).json({ message: err.message });
    }

    return next(err);
  }
});

router.delete('/:id', async (req, res, next) => {
  if (!isValidCartId(req.params.id)) {
    return res.status(400).json({ message: 'Invalid cart item ID' });
  }

  try {
    const cartItem = await Cart.findByIdAndDelete(req.params.id);
    if (!cartItem) {
      return res.status(404).json({ message: 'Cart item not found' });
    }

    return res.status(204).end();
  } catch (err) {
    return next(err);
  }
});

module.exports = router;
