const { describe, it, beforeEach } = require("node:test");
const assert = require("node:assert/strict");
const request = require("supertest");
const mongoose = require("mongoose");

process.env.NODE_ENV = "test";

const Product = require("../models/Product");
const { pool } = require("../config/mysql");
const app = require("../app");

let mongoStore = [];
let sqlStore = [];
let sqlNextId = 1;
let sqlQueries = [];

Product.create = async (data) => {
  const doc = {
    _id: new mongoose.Types.ObjectId().toString(),
    name: data.name,
    price: data.price,
    category: data.category ?? null,
    inStock: data.inStock ?? true,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };
  mongoStore.push(doc);
  return doc;
};

Product.find = () => ({
  sort: async () => [...mongoStore].reverse(),
});

Product.findById = async (id) =>
  mongoStore.find((item) => item._id === id) || null;

Product.findByIdAndUpdate = async (id, updates) => {
  const index = mongoStore.findIndex((item) => item._id === id);
  if (index === -1) return null;
  mongoStore[index] = {
    ...mongoStore[index],
    ...updates,
    updatedAt: new Date().toISOString(),
  };
  return mongoStore[index];
};

Product.findByIdAndDelete = async (id) => {
  const index = mongoStore.findIndex((item) => item._id === id);
  if (index === -1) return null;
  const [removed] = mongoStore.splice(index, 1);
  return removed;
};

pool.execute = async (sql, params = []) => {
  sqlQueries.push({ sql, params });

  if (sql.startsWith("INSERT INTO products")) {
    const row = {
      id: sqlNextId++,
      name: params[0],
      price: params[1],
      category: params[2],
      inStock: params[3] ? 1 : 0,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    sqlStore.push(row);
    return [{ insertId: row.id }];
  }

  if (sql.startsWith("SELECT * FROM products ORDER BY id DESC")) {
    return [[...sqlStore].sort((a, b) => b.id - a.id)];
  }

  if (sql.startsWith("SELECT * FROM products WHERE id = ?")) {
    const row = sqlStore.find((item) => item.id === params[0]);
    return [row ? [row] : []];
  }

  if (sql.startsWith("UPDATE products SET")) {
    const id = params[4];
    const index = sqlStore.findIndex((item) => item.id === id);
    if (index === -1) return [{ affectedRows: 0 }];
    sqlStore[index] = {
      ...sqlStore[index],
      name: params[0],
      price: params[1],
      category: params[2],
      inStock: params[3] ? 1 : 0,
      updatedAt: new Date().toISOString(),
    };
    return [{ affectedRows: 1 }];
  }

  if (sql.startsWith("DELETE FROM products WHERE id = ?")) {
    const index = sqlStore.findIndex((item) => item.id === params[0]);
    if (index === -1) return [{ affectedRows: 0 }];
    sqlStore.splice(index, 1);
    return [{ affectedRows: 1 }];
  }

  throw new Error(`Unexpected SQL query in test: ${sql}`);
};

beforeEach(() => {
  mongoStore = [];
  sqlStore = [];
  sqlNextId = 1;
  sqlQueries = [];
});

describe("NoSQLcontroller (/nosql/products)", () => {
  it("supports full CRUD flow and validation", async () => {
    const invalid = await request(app).post("/nosql/products").send({
      name: "",
      price: -5,
    });
    assert.equal(invalid.status, 400);

    const created = await request(app).post("/nosql/products").send({
      name: "Mechanical Keyboard",
      price: 89.5,
      category: "Peripherals",
    });
    assert.equal(created.status, 201);
    assert.equal(created.body.product.inStock, true);
    const id = created.body.product._id;

    const list = await request(app).get("/nosql/products");
    assert.equal(list.status, 200);
    assert.equal(list.body.count, 1);

    const one = await request(app).get(`/nosql/products/${id}`);
    assert.equal(one.status, 200);
    assert.equal(one.body.product.name, "Mechanical Keyboard");

    const badId = await request(app).get("/nosql/products/not-an-objectid");
    assert.equal(badId.status, 400);

    const updated = await request(app).put(`/nosql/products/${id}`).send({
      price: 79,
      inStock: false,
    });
    assert.equal(updated.status, 200);
    assert.equal(updated.body.product.price, 79);
    assert.equal(updated.body.product.inStock, false);

    const deleted = await request(app).delete(`/nosql/products/${id}`);
    assert.equal(deleted.status, 200);

    const missing = await request(app).get(`/nosql/products/${id}`);
    assert.equal(missing.status, 404);
  });
});

describe("SQLcontroller (/sql/products)", () => {
  it("supports full CRUD flow with parameterized SQL queries", async () => {
    const invalid = await request(app).post("/sql/products").send({
      name: "Mouse",
    });
    assert.equal(invalid.status, 400);

    const created = await request(app).post("/sql/products").send({
      name: "USB-C Hub",
      price: 34.99,
    });
    assert.equal(created.status, 201);
    assert.equal(created.body.product.inStock, true);
    assert.equal(created.body.product.category, null);
    const id = created.body.product.id;

    const list = await request(app).get("/sql/products");
    assert.equal(list.status, 200);
    assert.equal(list.body.count, 1);

    const one = await request(app).get(`/sql/products/${id}`);
    assert.equal(one.status, 200);
    assert.equal(one.body.product.name, "USB-C Hub");

    const badId = await request(app).get("/sql/products/abc");
    assert.equal(badId.status, 400);

    const updated = await request(app).put(`/sql/products/${id}`).send({
      category: "Accessories",
      inStock: false,
    });
    assert.equal(updated.status, 200);
    assert.equal(updated.body.product.name, "USB-C Hub");
    assert.equal(updated.body.product.category, "Accessories");
    assert.equal(updated.body.product.inStock, false);

    const deleted = await request(app).delete(`/sql/products/${id}`);
    assert.equal(deleted.status, 200);

    const missing = await request(app).get(`/sql/products/${id}`);
    assert.equal(missing.status, 404);

    // Ensure every parameterized query used placeholders
    const parameterized = sqlQueries.filter((q) => q.params.length > 0);
    assert.ok(parameterized.length >= 6);
    assert.ok(parameterized.every((q) => q.sql.includes("?")));
  });
});
