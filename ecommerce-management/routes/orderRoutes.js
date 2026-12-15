const express = require('express');
const mongoose = require('mongoose');
const Order = require('../models/Order');
const Product = require('../models/Product');

const router = express.Router();

function isValidOrderRequest(body) {
  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    return false;
  }

  const keys = Object.keys(body);
  if (
    keys.length !== 2
    || !keys.includes('username')
    || !keys.includes('products')
    || typeof body.username !== 'string'
    || body.username.trim().length === 0
    || !Array.isArray(body.products)
    || body.products.length === 0
  ) {
    return false;
  }

  return body.products.every((item) => (
    item
    && typeof item === 'object'
    && !Array.isArray(item)
    && Object.keys(item).length === 2
    && Object.prototype.hasOwnProperty.call(item, 'productId')
    && Object.prototype.hasOwnProperty.call(item, 'quantity')
    && mongoose.isValidObjectId(item.productId)
    && Number.isInteger(item.quantity)
    && item.quantity > 0
  ));
}

router.post('/', async (req, res, next) => {
  if (!isValidOrderRequest(req.body)) {
    return res.status(400).json({
      message: 'Provide a username and a non-empty products array of productId and positive whole-number quantity',
    });
  }

  try {
    const productIds = req.body.products.map((item) => item.productId);
    const products = await Product.find({ _id: { $in: productIds } });
    const productsById = new Map(
      products.map((product) => [String(product._id).toLowerCase(), product]),
    );
    const requestedQuantities = new Map();

    for (const item of req.body.products) {
      const productId = String(item.productId).toLowerCase();
      const product = productsById.get(productId);
      if (!product) {
        return res.status(404).json({ message: `Product not found: ${productId}` });
      }

      requestedQuantities.set(
        productId,
        (requestedQuantities.get(productId) || 0) + item.quantity,
      );
    }

    for (const [productId, quantity] of requestedQuantities) {
      if (quantity > productsById.get(productId).stock) {
        return res.status(400).json({
          message: `Requested quantity exceeds available stock for product ${productId}`,
        });
      }
    }

    const orderProducts = req.body.products.map((item) => {
      const product = productsById.get(String(item.productId).toLowerCase());
      return {
        productId: product._id,
        name: product.name,
        price: product.price,
        quantity: item.quantity,
      };
    });
    const totalAmount = orderProducts.reduce(
      (total, item) => total + item.price * item.quantity,
      0,
    );

    const order = await Order.create({
      username: req.body.username.trim(),
      products: orderProducts,
      totalAmount,
    });
    await order.populate('products.productId');
    return res.status(201).json(order);
  } catch (err) {
    if (err instanceof mongoose.Error.ValidationError || err instanceof mongoose.Error.CastError) {
      return res.status(400).json({ message: err.message });
    }

    return next(err);
  }
});

router.get('/', async (req, res, next) => {
  try {
    const orders = await Order.find()
      .sort({ orderDate: -1 })
      .populate('products.productId');
    return res.json(orders);
  } catch (err) {
    return next(err);
  }
});

router.get('/:id', async (req, res, next) => {
  if (!mongoose.isValidObjectId(req.params.id)) {
    return res.status(400).json({ message: 'Invalid order ID' });
  }

  try {
    const order = await Order.findById(req.params.id).populate('products.productId');
    if (!order) {
      return res.status(404).json({ message: 'Order not found' });
    }

    return res.json(order);
  } catch (err) {
    return next(err);
  }
});

router.put('/:id/status', async (req, res, next) => {
  if (!mongoose.isValidObjectId(req.params.id)) {
    return res.status(400).json({ message: 'Invalid order ID' });
  }

  if (
    !req.body
    || typeof req.body !== 'object'
    || Array.isArray(req.body)
    || Object.keys(req.body).length !== 1
    || typeof req.body.orderStatus !== 'string'
    || req.body.orderStatus.trim().length === 0
  ) {
    return res.status(400).json({ message: 'Provide a non-empty orderStatus' });
  }

  try {
    const order = await Order.findByIdAndUpdate(
      req.params.id,
      { orderStatus: req.body.orderStatus.trim() },
      { new: true, runValidators: true },
    ).populate('products.productId');

    if (!order) {
      return res.status(404).json({ message: 'Order not found' });
    }

    return res.json(order);
  } catch (err) {
    if (err instanceof mongoose.Error.ValidationError || err instanceof mongoose.Error.CastError) {
      return res.status(400).json({ message: err.message });
    }

    return next(err);
  }
});

module.exports = router;
