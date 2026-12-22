const { query } = require("../db");
const { parsePositiveInt } = require("../validation");

// GET /categories/:id/products
async function listCategoryProducts(req, res, next) {
    try {
        const id = parsePositiveInt(req.params.id);

        if (id === null) {
            return res.status(400).json({ error: "id must be a positive integer" });
        }

        // Check that the category exists first
        const categoryResult = await query(
            "SELECT category_id, name FROM categories WHERE category_id = $1",
            [id]
        );

        if (categoryResult.rowCount === 0) {
            return res.status(404).json({ error: "Category not found" });
        }

        // Get all products in this category with currency code and category name
        const sql = `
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
            WHERE p.category_id = $1
            ORDER BY p.id
        `;

        const result = await query(sql, [id]);
        return res.json(result.rows);
    } catch (err) {
        next(err);
    }
}

module.exports = {
    listCategoryProducts,
};
