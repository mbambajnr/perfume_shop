-- Perfume Shop database setup
-- Run this on a fresh database:
--   createdb perfume_shop
--   psql -d perfume_shop -f database/00_setup.sql

DROP TABLE IF EXISTS products CASCADE;
DROP TABLE IF EXISTS categories CASCADE;
DROP TABLE IF EXISTS currencies CASCADE;

CREATE TABLE currencies (
    currency_id SERIAL PRIMARY KEY,
    code VARCHAR(3) NOT NULL UNIQUE,
    name VARCHAR(50) NOT NULL
);

CREATE TABLE categories (
    category_id SERIAL PRIMARY KEY,
    name VARCHAR(100) NOT NULL UNIQUE
);

CREATE TABLE products (
    id SERIAL PRIMARY KEY,
    name VARCHAR(150) NOT NULL,
    price NUMERIC(10,2) NOT NULL CHECK (price > 0),
    currency_id INTEGER NOT NULL REFERENCES currencies(currency_id),
    category_id INTEGER NOT NULL REFERENCES categories(category_id),
    stock INTEGER NOT NULL DEFAULT 0 CHECK (stock >= 0)
);

-- Currencies
INSERT INTO currencies (code, name) VALUES
    ('GHS', 'Ghanaian Cedi'),
    ('USD', 'US Dollar');

-- Categories
INSERT INTO categories (name) VALUES
    ('Men'),
    ('Women'),
    ('Unisex');

-- Products
-- currency_id 1 = GHS
-- category_id 1 = Men, 2 = Women, 3 = Unisex
INSERT INTO products (name, price, currency_id, category_id, stock) VALUES
    ('Sauvage', 1800.00, 1, 1, 50),
    ('Bleu de Chanel', 2200.00, 1, 1, 50),
    ('Libre', 1950.00, 1, 2, 30),
    ('La Vie Est Belle', 1650.00, 1, 2, 20),
    ('Eros', 1200.00, 1, 1, 0),
    ('Acqua di Gio', 1450.00, 1, 1, 25),
    ('Baccarat Rouge 540', 4200.00, 1, 3, 10),
    ('Oud for Glory', 450.00, 1, 3, 40),
    ('Club de Nuit Intense Man', 650.00, 1, 1, 0),
    ('Khamrah', 550.00, 1, 3, 35),
    ('Good Girl', 1850.00, 1, 2, 18),
    ('Light Blue', 1100.00, 1, 3, 22),
    ('No. 5', 2350.00, 1, 2, 15),
    ('Yara', 400.00, 1, 2, 12);
