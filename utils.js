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
]

function totalPrices(products){
    let total = 0;
     for (const product of products){
        total = total + product.price;
     }

     return total;
}

module.exports = {products, totalPrices};