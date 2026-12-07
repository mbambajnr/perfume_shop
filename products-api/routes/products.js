const express = require("express");
const { products, getProducts } = require("../data/products");

const router = express.Router();

// GET /products?minPrice=300
router.get("/", async (req, res, next) => {
    try {
        const { minPrice } = req.query;

        // Validate before awaiting so bad input fails fast
        if (minPrice !== undefined && (
            typeof minPrice !== "string" ||
            minPrice.trim() === "" ||
            !Number.isFinite(Number(minPrice))
        )) {
            return res.status(400).json({ error: "minPrice must be a number" });
        }

        const list = await getProducts();

        if (minPrice === undefined) {
            return res.json(list);
        }

        return res.json(list.filter((product) => product.price >= Number(minPrice)));
    } catch (err) {
        next(err);
    }
});

// GET /products/:id
router.get("/:id", (req, res) => {
    const id = Number(req.params.id);
    const product = products.find((item) => item.id === id);

    if (!product) {
        return res.status(404).json({ error: "Product not found" });
    }

    return res.json(product);
});

// POST /products
router.post("/", (req, res) => {
    const { name, price, stock } = req.body ?? {};

    if (typeof name !== "string" || name.trim() === "") {
        return res.status(400).json({ error: "name is required" });
    }

    if (!Number.isFinite(price)) {
        return res.status(400).json({ error: "price must be a number" });
    }

    if (stock !== undefined && (!Number.isInteger(stock) || stock < 0)) {
        return res.status(400).json({ error: "stock must be a non-negative integer" });
    }

    const id = products.reduce((max, product) => Math.max(max, product.id), 0) + 1;
    const product = {
        id,
        name: name.trim(),
        price,
        stock: stock ?? 0,
    };

    products.push(product);
    return res.status(201).json(product);
});

// PATCH /products/:id
router.patch("/:id", (req, res) => {
    const id = Number(req.params.id);
    const product = products.find((item) => item.id === id);

    if (!product) {
        return res.status(404).json({ error: "Product not found" });
    }

    const { price } = req.body ?? {};

    if (!Number.isFinite(price)) {
        return res.status(400).json({ error: "price must be a number" });
    }

    product.price = price;
    return res.json(product);
});

// DELETE /products/:id
router.delete("/:id", (req, res) => {
    const id = Number(req.params.id);
    const index = products.findIndex((item) => item.id === id);

    if (index === -1) {
        return res.status(404).json({ error: "Product not found" });
    }

    const [removed] = products.splice(index, 1);
    return res.json(removed);
});

module.exports = router;
