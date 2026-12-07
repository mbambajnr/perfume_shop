const products = [
    {
        id: 1,
        name: "Amraf",
        price: 200.24,
        stock: 300
    },
    {
        id: 2,
        name: "Zara",
        price: 202.24,
        stock: 0
    },
    {
        id: 3,
        name: "Hermes",
        price: 302.24,
        stock: 30
    },
    {
        id: 4,
        name: "Gucci",
        price: 3000.00,
        stock: 90
    },
    {
        id: 5,
        name: "Pegasus",
        price: 500.24,
        stock: 0
    },
    {
        id: 6,
        name: "Moonlight",
        price: 250.24,
        stock: 100
    },
];

// Resolves with the in-memory product list after a 1-second delay.
// Set FAIL_RATE=1 to simulate a failure and exercise try/catch handling.
function getProducts() {
    return new Promise((resolve, reject) => {
        setTimeout(() => {
            if (process.env.FAIL_RATE === "1") {
                reject(new Error("Simulated product load failure"));
                return;
            }
            resolve(products);
        }, 1000);
    });
}

module.exports = { products, getProducts };
