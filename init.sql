CREATE TABLE stores (
    id SERIAL PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    base_url VARCHAR(255) NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE products (
    id SERIAL PRIMARY KEY,
    store_id INTEGER REFERENCES stores(id),
    name VARCHAR(255) NOT NULL,
    price DECIMAL(10, 2),
    currency VARCHAR(10) DEFAULT 'USD',
    image_url TEXT,
    product_url TEXT NOT NULL UNIQUE,
    style_tags JSONB,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Insertar algunas tiendas de prueba
INSERT INTO stores (name, base_url) VALUES 
('Zara', 'https://www.zara.com'),
('H&M', 'https://www2.hm.com');
