function errorHandler(err, req, res, next) {
    if (res.headersSent) {
        return next(err);
    }

    // Body parser and other Express client errors (e.g. malformed JSON)
    const status = err.status || err.statusCode;

    if (Number.isInteger(status) && status >= 400 && status < 500) {
        let message = err.expose ? err.message : "Bad request";

        if (err.type === "entity.parse.failed") {
            message = "Invalid JSON body";
        }

        return res.status(status).json({ error: message });
    }

    // Postgres data exceptions and constraint violations not handled in controllers
    if (typeof err.code === "string") {
        // 22xxx = data exceptions (value too long, out of range, invalid syntax, etc.)
        if (err.code.startsWith("22")) {
            return res.status(400).json({ error: "Invalid input value" });
        }

        // 23514 = check constraint error
        if (err.code === "23514") {
            return res.status(400).json({ error: "Input violates a database constraint" });
        }

        // 23503 = foreign key error
        if (err.code === "23503") {
            return res.status(400).json({ error: "Referenced record does not exist" });
        }

        // 23505 = unique constraint error
        if (err.code === "23505") {
            return res.status(400).json({ error: "Value must be unique" });
        }
    }

    console.error(err);
    return res.status(500).json({ error: "Something went wrong" });
}

module.exports = errorHandler;
