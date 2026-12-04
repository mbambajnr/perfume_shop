// const { greet } = require("./hello");

// console.log(greet())

const products = require('./utils');

products.forEach(product => {
    if(product.stock > 0){
        console.log(`Product Info: ${product.name} - GHS${product.price} (${product.stock} in stock)`);
   
    }
     else if(product.stock == 0)
    {
        console.log(`${product.name} - currently out of stock`);
    }
    else
        console.log(`Perfume unavailable`);
        

    
        
    
    
    
});