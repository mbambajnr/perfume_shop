const { getProducts } = require("./data/products");

async function main() {
    console.log("B. inside main, before await");

    try {
        const items = await getProducts();
        console.log(`C. after await — got ${items.length} products`);
    } catch (err) {
        console.error(`C. await rejected: ${err.message}`);
    } finally {
        console.log("D. main finished (finally)");
    }
}

console.log("A. before calling main");
main();
console.log("E. after calling main (synchronous)");
