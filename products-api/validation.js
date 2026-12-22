const MAX_INT4 = 2147483647;
const MIN_PRICE = 0.01;
const MAX_PRICE = 99999999.99;
const MAX_NAME_LENGTH = 150;

// Form posts send numbers as strings, so convert them before checking
function toNumber(value) {
    if (typeof value === "string" && value.trim() !== "") {
        return Number(value);
    }

    return value;
}

// Accepts a positive integer that fits in a Postgres INTEGER column
function parsePositiveInt(value) {
    let number;

    if (typeof value === "number") {
        number = value;
    } else if (typeof value === "string" && /^\d+$/.test(value)) {
        number = Number(value);
    } else {
        return null;
    }

    if (!Number.isInteger(number) || number <= 0 || number > MAX_INT4) {
        return null;
    }

    return number;
}

// Accepts a non-negative integer that fits in a Postgres INTEGER column
function parseNonNegativeInt(value) {
    const number = toNumber(value);

    if (
        typeof number !== "number" ||
        !Number.isInteger(number) ||
        number < 0 ||
        number > MAX_INT4
    ) {
        return null;
    }

    return number;
}

// Accepts a value that fits in NUMERIC(10,2) and check (price > 0)
function parsePrice(value) {
    const number = toNumber(value);

    if (
        typeof number !== "number" ||
        !Number.isFinite(number) ||
        number < MIN_PRICE ||
        number > MAX_PRICE
    ) {
        return null;
    }

    return number;
}

module.exports = {
    MAX_INT4,
    MIN_PRICE,
    MAX_PRICE,
    MAX_NAME_LENGTH,
    parsePositiveInt,
    parseNonNegativeInt,
    parsePrice,
};
