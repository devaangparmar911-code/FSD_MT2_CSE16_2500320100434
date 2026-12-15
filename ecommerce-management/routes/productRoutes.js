
const express = require('express');
const mongoose = require('mongoose');
const Product = require('../models/Product');

const router = express.Router();
const editableFields = ['name', 'category', 'price', 'stock', 'description'];

function getProductFields(body) {
  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    return null;
  }

  const keys = Object.keys(body);
  if (keys.length === 0 || keys.some((key) => !editableFields.includes(key))) {
    return null;
  }

  return body;
}

function isValidProductId(id) {
  return mongoose.isValidObjectId(id);
}

router.post('/', async (req, res, next) => {
  const fields = getProductFields(req.body);
  if (!fields) {
    return res.status(400).json({
      message: 'Provide product fields only: name, category, price, stock, description',
    });
  }

  try {
    const product = await Product.create(fields);
    return res.status(201).json(product);
  } catch (err) {
    if (err instanceof mongoose.Error.ValidationError || err instanceof mongoose.Error.CastError) {
      return res.status(400).json({ message: err.message });
    }

    return next(err);
  }
});

router.get('/', async (req, res, next) => {
  try {
    const products = await Product.find().sort({ createdAt: -1 });
    return res.json(products);
  } catch (err) {
    return next(err);
  }
});

router.get('/:id', async (req, res, next) => {
  if (!isValidProductId(req.params.id)) {
    return res.status(400).json({ message: 'Invalid product ID' });
  }

  try {
    const product = await Product.findById(req.params.id);
    if (!product) {
      return res.status(404).json({ message: 'Product not found' });
    }

    return res.json(product);
  } catch (err) {
    return next(err);
  }
});

router.put('/:id', async (req, res, next) => {
  if (!isValidProductId(req.params.id)) {
    return res.status(400).json({ message: 'Invalid product ID' });
  }

  const fields = getProductFields(req.body);
  if (!fields) {
    return res.status(400).json({
      message: 'Provide one or more product fields only: name, category, price, stock, description',
    });
  }

  try {
    const product = await Product.findByIdAndUpdate(req.params.id, fields, {
      new: true,
      runValidators: true,
    });

    if (!product) {
      return res.status(404).json({ message: 'Product not found' });
    }

    return res.json(product);
  } catch (err) {
    if (err instanceof mongoose.Error.ValidationError || err instanceof mongoose.Error.CastError) {
      return res.status(400).json({ message: err.message });
    }

    return next(err);
  }
});

router.delete('/:id', async (req, res, next) => {
  if (!isValidProductId(req.params.id)) {
    return res.status(400).json({ message: 'Invalid product ID' });
  }

  try {
    const product = await Product.findByIdAndDelete(req.params.id);
    if (!product) {
      return res.status(404).json({ message: 'Product not found' });
    }

    return res.status(204).end();
  } catch (err) {
    return next(err);
  }
});

module.exports = router;
