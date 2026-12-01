const express = require("express");
const NoSQLcontroller = require("../controllers/NoSQLcontroller");

const router = express.Router();

router.post("/products", NoSQLcontroller.createProduct);
router.get("/products", NoSQLcontroller.getAllProducts);
router.get("/products/:id", NoSQLcontroller.getProductById);
router.put("/products/:id", NoSQLcontroller.updateProduct);
router.delete("/products/:id", NoSQLcontroller.deleteProduct);

module.exports = router;
