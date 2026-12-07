const express = require("express");
const logger = require("./middleware/logger");
const errorHandler = require("./middleware/error-handler");
const productsRouter = require("./routes/products");

const app = express();

app.use(express.json());
app.use(logger);

app.get("/health", (req, res) => {
    res.json({ status: "ok" });
});

app.use("/products", productsRouter);

// Unknown routes
app.use((req, res) => {
    res.status(404).json({ error: "Route not found" });
});

// Must be registered last and take four arguments
app.use(errorHandler);

const PORT = 3000;

app.listen(PORT, () => {
    console.log(`API listening on http://localhost:${PORT}`);
});
