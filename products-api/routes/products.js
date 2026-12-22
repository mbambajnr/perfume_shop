const express = require("express");
const {
    listProducts,
    getProduct,
    createProduct,
    updateProduct,
    deleteProduct,
} = require("../controllers/productController");

const router = express.Router();

// GET /products?minPrice=300
router.get("/", listProducts);

// GET /products/:id
router.get("/:id", getProduct);

// POST /products
router.post("/", createProduct);

// PATCH /products/:id
router.patch("/:id", updateProduct);

// DELETE /products/:id
router.delete("/:id", deleteProduct);

module.exports = router;
