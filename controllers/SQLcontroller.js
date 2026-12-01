const { pool } = require("../config/mysql");
const { parseCreatePayload, parseUpdatePayload } = require("../utils/validateProduct");

function parseId(rawId) {
  if (!/^\d+$/.test(String(rawId))) {
    return null;
  }
  const id = Number(rawId);
  return Number.isSafeInteger(id) && id > 0 ? id : null;
}

function formatRow(row) {
  return {
    id: row.id,
    name: row.name,
    price: Number(row.price),
    category: row.category,
    inStock: Boolean(row.inStock),
    createdAt: row.createdAt,
    updatedAt: row.updatedAt,
  };
}

async function createProduct(req, res, next) {
  try {
    const { error, data } = parseCreatePayload(req.body);
    if (error) {
      return res.status(400).json({ message: error });
    }

    const [result] = await pool.execute(
      "INSERT INTO products (name, price, category, inStock) VALUES (?, ?, ?, ?)",
      [data.name, data.price, data.category, data.inStock]
    );

    const [rows] = await pool.execute(
      "SELECT * FROM products WHERE id = ?",
      [result.insertId]
    );

    return res.status(201).json({ product: formatRow(rows[0]) });
  } catch (err) {
    return next(err);
  }
}

async function getAllProducts(req, res, next) {
  try {
    const [rows] = await pool.execute(
      "SELECT * FROM products ORDER BY id DESC"
    );
    const products = rows.map(formatRow);

    return res.status(200).json({ count: products.length, products });
  } catch (err) {
    return next(err);
  }
}

async function getProductById(req, res, next) {
  try {
    const id = parseId(req.params.id);
    if (!id) {
      return res.status(400).json({ message: "Invalid product ID" });
    }

    const [rows] = await pool.execute(
      "SELECT * FROM products WHERE id = ?",
      [id]
    );

    if (rows.length === 0) {
      return res.status(404).json({ message: "Product not found" });
    }

    return res.status(200).json({ product: formatRow(rows[0]) });
  } catch (err) {
    return next(err);
  }
}

async function updateProduct(req, res, next) {
  try {
    const id = parseId(req.params.id);
    if (!id) {
      return res.status(400).json({ message: "Invalid product ID" });
    }

    const { error, data } = parseUpdatePayload(req.body);
    if (error) {
      return res.status(400).json({ message: error });
    }

    const [existingRows] = await pool.execute(
      "SELECT * FROM products WHERE id = ?",
      [id]
    );

    if (existingRows.length === 0) {
      return res.status(404).json({ message: "Product not found" });
    }

    const existing = formatRow(existingRows[0]);
    const nextValues = {
      name: data.name !== undefined ? data.name : existing.name,
      price: data.price !== undefined ? data.price : existing.price,
      category: data.category !== undefined ? data.category : existing.category,
      inStock: data.inStock !== undefined ? data.inStock : existing.inStock,
    };

    await pool.execute(
      "UPDATE products SET name = ?, price = ?, category = ?, inStock = ? WHERE id = ?",
      [
        nextValues.name,
        nextValues.price,
        nextValues.category,
        nextValues.inStock,
        id,
      ]
    );

    const [updatedRows] = await pool.execute(
      "SELECT * FROM products WHERE id = ?",
      [id]
    );

    return res.status(200).json({ product: formatRow(updatedRows[0]) });
  } catch (err) {
    return next(err);
  }
}

async function deleteProduct(req, res, next) {
  try {
    const id = parseId(req.params.id);
    if (!id) {
      return res.status(400).json({ message: "Invalid product ID" });
    }

    const [rows] = await pool.execute(
      "SELECT * FROM products WHERE id = ?",
      [id]
    );

    if (rows.length === 0) {
      return res.status(404).json({ message: "Product not found" });
    }

    await pool.execute("DELETE FROM products WHERE id = ?", [id]);

    return res.status(200).json({
      message: "Product deleted",
      product: formatRow(rows[0]),
    });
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
