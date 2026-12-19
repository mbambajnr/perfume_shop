const productList = document.getElementById("product-list");
const statusEl = document.getElementById("status");

function renderProduct(product) {
    const item = document.createElement("li");
    item.className = "product-card";

    const name = document.createElement("h2");
    name.textContent = product.name;

    const details = document.createElement("p");
    details.className = "details";
    details.textContent = product.category;

    const price = document.createElement("p");
    price.className = "price";

    const formatter = new Intl.NumberFormat("en-GH", {
        style: "currency",
        currency: product.currency,
    });

    price.textContent = formatter.format(Number(product.price));

    const stock = document.createElement("p");
    stock.className = product.stock > 0 ? "stock in-stock" : "stock out-of-stock";
    stock.textContent = product.stock > 0
        ? `${product.stock} in stock`
        : "Out of stock";

    item.append(name, details, price, stock);
    return item;
}

async function loadProducts() {
    try {
        const response = await fetch("/products");
        if (!response.ok) {
            throw new Error(`Request failed with status ${response.status}`);
        }

        const products = await response.json();
        productList.replaceChildren(...products.map(renderProduct));
        statusEl.hidden = true;
    } catch (error) {
        statusEl.textContent = "Could not load products. Please try again later.";
        statusEl.classList.add("error");
        console.error(error);
    }
}

loadProducts();
