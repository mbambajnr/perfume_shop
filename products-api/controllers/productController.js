const { query } = require("../db");
const {
    MAX_NAME_LENGTH,
    parsePositiveInt,
    parseNonNegativeInt,
    parsePrice,
} = require("../validation");

const PRODUCT_COLUMNS = `
        p.id,
        p.name,
        p.price::float8 AS price,
        c.code AS currency,
        cat.name AS category,
        p.stock
`;

const PRODUCT_JOINS = `
    JOIN currencies c ON c.currency_id = p.currency_id
    JOIN categories cat ON cat.category_id = p.category_id
`;

const PRODUCT_SELECT = `
    SELECT ${PRODUCT_COLUMNS}
    FROM products p
    ${PRODUCT_JOINS}
`;

// Builds the joined product select against a CTE (inserted, updated, deleted)
function joinedProductSelect(source) {
    return `
        SELECT ${PRODUCT_COLUMNS}
        FROM ${source} p
        ${PRODUCT_JOINS}
    `;
}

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
        const id = parsePositiveInt(req.params.id);

        if (id === null) {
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
async function createProduct(req, res, next) {
    const body = req.body ?? {};
    const name = body.name;
    const price = parsePrice(body.price);
    const stock = parseNonNegativeInt(body.stock === undefined ? 0 : body.stock);
    const currencyId = parsePositiveInt(body.currency_id);
    const categoryId = parsePositiveInt(body.category_id);

    if (typeof name !== "string" || name.trim() === "") {
        return res.status(400).json({ error: "name is required" });
    }

    const trimmedName = name.trim();

    if (trimmedName.length > MAX_NAME_LENGTH) {
        return res.status(400).json({
            error: `name must be ${MAX_NAME_LENGTH} characters or less`
        });
    }

    if (price === null) {
        return res.status(400).json({
            error: "price must be a number between 0.01 and 99999999.99"
        });
    }

    if (stock === null) {
        return res.status(400).json({
            error: "stock must be a non-negative integer"
        });
    }

    if (currencyId === null) {
        return res.status(400).json({
            error: "currency_id must be a positive integer"
        });
    }

    if (categoryId === null) {
        return res.status(400).json({
            error: "category_id must be a positive integer"
        });
    }

    try {
        const sql = `
            WITH inserted AS (
                INSERT INTO products (name, price, currency_id, category_id, stock)
                VALUES ($1, $2, $3, $4, $5)
                RETURNING *
            )
            ${joinedProductSelect("inserted")}
        `;

        const values = [
            trimmedName,
            price,
            currencyId,
            categoryId,
            stock
        ];

        const result = await query(sql, values);
        return res.status(201).json(result.rows[0]);
    } catch (err) {
        // 23503 = foreign key error (currency or category does not exist)
        if (err.code === "23503") {
            if (err.constraint === "products_currency_id_fkey") {
                return res.status(400).json({
                    error: "currency_id does not exist"
                });
            }

            if (err.constraint === "products_category_id_fkey") {
                return res.status(400).json({
                    error: "category_id does not exist"
                });
            }

            return res.status(400).json({
                error: "category_id or currency_id does not exist"
            });
        }

        // 23514 = check constraint error (price or stock is invalid)
        if (err.code === "23514") {
            return res.status(400).json({
                error: "price must be greater than 0 and stock must be 0 or more"
            });
        }

        next(err);
    }
}

// PATCH /products/:id
async function updateProduct(req, res, next) {
    const id = parsePositiveInt(req.params.id);

    if (id === null) {
        return res.status(400).json({ error: "id must be a positive integer" });
    }

    const body = req.body ?? {};
    const price = parsePrice(body.price);

    if (price === null) {
        return res.status(400).json({
            error: "price must be a number between 0.01 and 99999999.99"
        });
    }

    try {
        const sql = `
            WITH updated AS (
                UPDATE products
                SET price = $1
                WHERE id = $2
                RETURNING *
            )
            ${joinedProductSelect("updated")}
        `;

        const result = await query(sql, [price, id]);

        if (result.rowCount === 0) {
            return res.status(404).json({ error: "Product not found" });
        }

        return res.json(result.rows[0]);
    } catch (err) {
        if (err.code === "23514") {
            return res.status(400).json({
                error: "price must be greater than 0"
            });
        }

        next(err);
    }
}

// DELETE /products/:id
async function deleteProduct(req, res, next) {
    const id = parsePositiveInt(req.params.id);

    if (id === null) {
        return res.status(400).json({ error: "id must be a positive integer" });
    }

    try {
        const sql = `
            WITH deleted AS (
                DELETE FROM products
                WHERE id = $1
                RETURNING *
            )
            ${joinedProductSelect("deleted")}
        `;
        const result = await query(sql, [id]);

        if (result.rowCount === 0) {
            return res.status(404).json({ error: "Product not found" });
        }

        return res.json(result.rows[0]);
    } catch (err) {
        next(err);
    }
}

module.exports = {
    listProducts,
    getProduct,
    createProduct,
    updateProduct,
    deleteProduct,
};
