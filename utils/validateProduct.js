function parseCreatePayload(body = {}) {
  const { name, price, category, inStock } = body;

  if (typeof name !== "string" || !name.trim()) {
    return { error: "Product name is required" };
  }

  if (typeof price !== "number" || !Number.isFinite(price) || price < 0) {
    return { error: "Product price must be a non-negative number" };
  }

  if (category !== undefined && category !== null && typeof category !== "string") {
    return { error: "Category must be a string" };
  }

  if (inStock !== undefined && typeof inStock !== "boolean") {
    return { error: "inStock must be a boolean" };
  }

  return {
    data: {
      name: name.trim(),
      price,
      category: typeof category === "string" ? category.trim() || null : null,
      inStock: inStock === undefined ? true : inStock,
    },
  };
}

function parseUpdatePayload(body = {}) {
  const { name, price, category, inStock } = body;
  const updates = {};

  if (name !== undefined) {
    if (typeof name !== "string" || !name.trim()) {
      return { error: "Product name must be a non-empty string" };
    }
    updates.name = name.trim();
  }

  if (price !== undefined) {
    if (typeof price !== "number" || !Number.isFinite(price) || price < 0) {
      return { error: "Product price must be a non-negative number" };
    }
    updates.price = price;
  }

  if (category !== undefined) {
    if (category !== null && typeof category !== "string") {
      return { error: "Category must be a string or null" };
    }
    updates.category = typeof category === "string" ? category.trim() || null : null;
  }

  if (inStock !== undefined) {
    if (typeof inStock !== "boolean") {
      return { error: "inStock must be a boolean" };
    }
    updates.inStock = inStock;
  }

  if (Object.keys(updates).length === 0) {
    return { error: "Provide at least one field to update" };
  }

  return { data: updates };
}

module.exports = {
  parseCreatePayload,
  parseUpdatePayload,
};
