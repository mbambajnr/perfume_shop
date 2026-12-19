ALTER TABLE products
ADD COLUMN stock INTEGER NOT NULL DEFAULT 0 CHECK (stock >= 0);

UPDATE products SET stock = 50;
UPDATE products SET stock = 0 WHERE product_id IN (5, 9);
UPDATE products SET stock = 12 WHERE product_id = 15;
