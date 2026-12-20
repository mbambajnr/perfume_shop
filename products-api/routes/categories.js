const express = require("express");
const { listCategoryProducts } = require("../controllers/categoryController");

const router = express.Router();

// GET /categories/:id/products
router.get("/:id/products", listCategoryProducts);

module.exports = router;
