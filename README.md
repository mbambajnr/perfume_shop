# Perfume Shop API

A small perfume shop API built with Node.js, Express and PostgreSQL.

It stores products, categories and currencies in Postgres. The API returns
prices as numbers and currency codes separately, and the frontend formats them
for display.

## Requirements

- Node.js
- PostgreSQL

## Setup

1. Create the database:

   ```sh
   createdb perfume_shop
   ```

2. Run the setup script:

   ```sh
   psql -d perfume_shop -f database/00_setup.sql
   ```

   This script drops and recreates the tables, then adds the seed data.
   Running it again will reset all data.

3. Create your `.env` file:

   ```sh
   cp .env.example .env
   ```

   Edit `.env` if your Postgres username or password is different.

4. Install packages:

   ```sh
   npm install
   ```

5. Start the API:

   ```sh
   npm start
   ```

The API runs at `http://localhost:3000`. Open that URL in a browser to see the
product list.

## Environment variables

| Name | Example | Description |
| --- | --- | --- |
| `DATABASE_URL` | `postgresql://localhost:5432/perfume_shop` | Postgres connection string |
| `PORT` | `3000` | Port the API listens on |

## Database tables

- `categories` — `category_id`, `name`
- `currencies` — `currency_id`, `code`, `name`
- `products` — `id`, `name`, `price`, `currency_id`, `category_id`, `stock`

`products.currency_id` points to `currencies.currency_id` and
`products.category_id` points to `categories.category_id`.

## Endpoints

| Method | Path | What it does |
| --- | --- | --- |
| GET | `/health` | Check that the API is running |
| GET | `/products` | List all products |
| GET | `/products?minPrice=1000` | List products at or above a price |
| GET | `/products/:id` | Get one product by id |
| POST | `/products` | Create a product |
| PATCH | `/products/:id` | Update a product's price |
| DELETE | `/products/:id` | Delete a product |
| GET | `/categories/:id/products` | List products in a category |

### Product response

```json
{
  "id": 1,
  "name": "Sauvage",
  "price": 1800,
  "currency": "GHS",
  "category": "Men",
  "stock": 50
}
```

### Create a product

`POST /products` accepts JSON or `x-www-form-urlencoded`.

```json
{
  "name": "Sauvage",
  "price": 1800,
  "currency_id": 1,
  "category_id": 1,
  "stock": 50
}
```

- `currency_id` and `category_id` are required.
- `stock` is optional and defaults to `0`.
- `name` must be 150 characters or less.
- `price` must be between `0.01` and `99999999.99`.
- `stock`, `currency_id`, and `category_id` must be positive integers (`stock` may be `0`) within the Postgres `INTEGER` range.
- Invalid input, including malformed JSON, returns `400`.
- An unknown `currency_id` or `category_id` returns `400` with a message saying which one does not exist.

### Update a product price

`PATCH /products/:id`

```json
{
  "price": 1900
}
```

Returns the updated product in the same shape as `GET /products/:id`, or `404`
if the product does not exist.

### Delete a product

`DELETE /products/:id`

Returns the deleted product in the same shape as `GET /products/:id`, or `404`
if the product does not exist.

### Response shape for writes

`POST`, `PATCH`, and `DELETE` return the same joined product shape as `GET`:

```json
{
  "id": 1,
  "name": "Sauvage",
  "price": 1800,
  "currency": "GHS",
  "category": "Men",
  "stock": 50
}
```

### Errors

Errors are returned as JSON: `{ "error": "..." }`. Malformed JSON and invalid
input return `400`, missing products or categories return `404`, and unexpected
server errors return `500`.

## Example requests

```sh
curl http://localhost:3000/products
curl "http://localhost:3000/products?minPrice=1000"
curl http://localhost:3000/products/1
curl http://localhost:3000/categories/1/products
curl -X POST http://localhost:3000/products \
  -H "Content-Type: application/json" \
  -d '{"name":"Sauvage","price":1800,"currency_id":1,"category_id":1,"stock":50}'
curl -X PATCH http://localhost:3000/products/1 \
  -H "Content-Type: application/json" \
  -d '{"price":1900}'
curl -X DELETE http://localhost:3000/products/1
```

## Project structure

```text
database/00_setup.sql              Database tables and seed data
postman/perfume_shop.postman_collection.json  Postman collection
products-api/
  controllers/
    productController.js         Product request handlers
    categoryController.js        Category request handlers
  middleware/
    logger.js                    Request logger
    error-handler.js             Error handler
  routes/
    products.js                  Product routes
    categories.js                Category routes
  db.js                          Postgres connection pool
  server.js                      Express app (entry point)
  validation.js                  Input validation helpers
public/
  index.html                       Frontend page
  main.js                          Fetches and displays products
  styles.css                       Page styles
  404.html                         Not found page
```
