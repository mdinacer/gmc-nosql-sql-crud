const mongoose = require("mongoose");
const Product = require("../models/Product");
const { parseCreatePayload, parseUpdatePayload } = require("../utils/validateProduct");

async function createProduct(req, res, next) {
  try {
    const { error, data } = parseCreatePayload(req.body);
    if (error) {
      return res.status(400).json({ message: error });
    }

    const product = await Product.create(data);
    return res.status(201).json({ product });
  } catch (err) {
    return next(err);
  }
}

async function getAllProducts(req, res, next) {
  try {
    const products = await Product.find().sort({ createdAt: -1 });
    return res.status(200).json({ count: products.length, products });
  } catch (err) {
    return next(err);
  }
}

async function getProductById(req, res, next) {
  try {
    const { id } = req.params;
    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({ message: "Invalid product ID" });
    }

    const product = await Product.findById(id);
    if (!product) {
      return res.status(404).json({ message: "Product not found" });
    }

    return res.status(200).json({ product });
  } catch (err) {
    return next(err);
  }
}

async function updateProduct(req, res, next) {
  try {
    const { id } = req.params;
    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({ message: "Invalid product ID" });
    }

    const { error, data } = parseUpdatePayload(req.body);
    if (error) {
      return res.status(400).json({ message: error });
    }

    const product = await Product.findByIdAndUpdate(id, data, {
      new: true,
      runValidators: true,
    });

    if (!product) {
      return res.status(404).json({ message: "Product not found" });
    }

    return res.status(200).json({ product });
  } catch (err) {
    return next(err);
  }
}

async function deleteProduct(req, res, next) {
  try {
    const { id } = req.params;
    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({ message: "Invalid product ID" });
    }

    const product = await Product.findByIdAndDelete(id);
    if (!product) {
      return res.status(404).json({ message: "Product not found" });
    }

    return res.status(200).json({ message: "Product deleted", product });
  } catch (err) {
    return next(err);
  }
}

module.exports = {
  createProduct,
  getAllProducts,
  getProductById,
  updateProduct,
  deleteProduct,
};
