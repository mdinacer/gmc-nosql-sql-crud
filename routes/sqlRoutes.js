const express = require("express");
const SQLcontroller = require("../controllers/SQLcontroller");

const router = express.Router();

router.post("/products", SQLcontroller.createProduct);
router.get("/products", SQLcontroller.getAllProducts);
router.get("/products/:id", SQLcontroller.getProductById);
router.put("/products/:id", SQLcontroller.updateProduct);
router.delete("/products/:id", SQLcontroller.deleteProduct);

module.exports = router;
