const express = require("express");
const { getProducts } = require("./data/products");

const app = express();
app.use(express.json());

app.get("/health", (req, res) => {
    res.json({ status: "ok" });
});

app.get("/products", async (req, res) => {
    try {
        const list = await getProducts();
        res.json(list);
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: "Could not load products" });
    }
});

const PORT = 3000;

app.listen(PORT, () => {
    console.log(`API listening on http://localhost:${PORT}`);
});
