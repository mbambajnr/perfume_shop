const path = require("path");
const express = require("express");
const logger = require("./middleware/logger");
const errorHandler = require("./middleware/error-handler");
const productsRouter = require("./routes/products");
const categoriesRouter = require("./routes/categories");
const { pool } = require("./db");

const app = express();

app.use(express.json());
app.use(express.urlencoded({ extended: false }));
app.use(logger);

// Serve static frontend files from the project root's public folder
app.use(express.static(path.join(__dirname, "..", "public")));

app.get("/health", (req, res) => {
    res.json({ status: "ok" });
});

app.use("/products", productsRouter);
app.use("/categories", categoriesRouter);

// Unknown routes
app.use((req, res) => {
    const isApiRequest =
        req.path.startsWith("/products") ||
        req.path.startsWith("/categories") ||
        req.path.startsWith("/health") ||
        req.accepts(["json", "html"]) === "json";

    if (isApiRequest) {
        return res.status(404).json({ error: "Route not found" });
    }

    return res.status(404).sendFile(path.join(__dirname, "..", "public", "404.html"));
});

// Must be registered last and take four arguments
app.use(errorHandler);

const PORT = process.env.PORT || 3000;

async function start() {
    try {
        await pool.query("SELECT 1");
        app.listen(PORT, () => {
            console.log(`API listening on http://localhost:${PORT}`);
        });
    } catch (err) {
        console.error("Could not connect to PostgreSQL", err);
        process.exit(1);
    }
}

start();
