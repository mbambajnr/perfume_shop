const { query } = require("../db");
const { products } = require("../data/products");

const PRODUCT_SELECT = `
    SELECT
        p.id,
        p.name,
        p.price::float8 AS price,
        c.code AS currency,
        cat.name AS category,
        p.stock
    FROM products p
    JOIN currencies c ON c.currency_id = p.currency_id
    JOIN categories cat ON cat.category_id = p.category_id
`;

// GET /products?minPrice=300
async function listProducts(req, res, next) {
    try {
        const minPrice = req.query.minPrice;

        // Check minPrice before running a query
        if (minPrice !== undefined) {
            if (typeof minPrice !== "string" || minPrice.trim() === "") {
                return res.status(400).json({
                    error: "minPrice must be a non-negative number"
                });
            }

            const minPriceNumber = Number(minPrice);

            if (!Number.isFinite(minPriceNumber) || minPriceNumber < 0) {
                return res.status(400).json({
                    error: "minPrice must be a non-negative number"
                });
            }
        }

        let sql = PRODUCT_SELECT;
        let values = [];

        if (minPrice !== undefined) {
            sql = sql + " WHERE p.price >= $1";
            values = [Number(minPrice)];
        }

        sql = sql + " ORDER BY p.id";

        const result = await query(sql, values);
        return res.json(result.rows);
    } catch (err) {
        next(err);
    }
}

// GET /products/:id
async function getProduct(req, res, next) {
    try {
        const id = Number(req.params.id);

        if (!Number.isInteger(id) || id <= 0) {
            return res.status(400).json({ error: "id must be a positive integer" });
        }

        const sql = PRODUCT_SELECT + " WHERE p.id = $1";
        const result = await query(sql, [id]);

        if (result.rowCount === 0) {
            return res.status(404).json({ error: "Product not found" });
        }

        return res.json(result.rows[0]);
    } catch (err) {
        next(err);
    }
}

// POST /products
function createProduct(req, res) {
    const { name, price, stock } = req.body ?? {};

    if (typeof name !== "string" || name.trim() === "") {
        return res.status(400).json({ error: "name is required" });
    }

    // Form posts arrive as strings, so coerce before validating
    const priceValue = typeof price === "string" && price.trim() !== ""
        ? Number(price)
        : price;

    if (!Number.isFinite(priceValue)) {
        return res.status(400).json({ error: "price must be a number" });
    }

    const stockValue = typeof stock === "string" && stock.trim() !== ""
        ? Number(stock)
        : (stock ?? 0);

    if (!Number.isInteger(stockValue) || stockValue < 0) {
        return res.status(400).json({ error: "stock must be a non-negative integer" });
    }

    const id = products.reduce((max, product) => Math.max(max, product.id), 0) + 1;
    const product = {
        id,
        name: name.trim(),
        price: priceValue,
        stock: stockValue,
    };

    products.push(product);
    return res.status(201).json(product);
}

// PATCH /products/:id
function updateProduct(req, res) {
    const id = Number(req.params.id);
    const product = products.find((item) => item.id === id);

    if (!product) {
        return res.status(404).json({ error: "Product not found" });
    }

    const { price } = req.body ?? {};

    const priceValue = typeof price === "string" && price.trim() !== ""
        ? Number(price)
        : price;

    if (!Number.isFinite(priceValue)) {
        return res.status(400).json({ error: "price must be a number" });
    }

    product.price = priceValue;
    return res.json(product);
}

// DELETE /products/:id
function deleteProduct(req, res) {
    const id = Number(req.params.id);
    const index = products.findIndex((item) => item.id === id);

    if (index === -1) {
        return res.status(404).json({ error: "Product not found" });
    }

    const [removed] = products.splice(index, 1);
    return res.json(removed);
}

module.exports = {
    listProducts,
    getProduct,
    createProduct,
    updateProduct,
    deleteProduct,
};
