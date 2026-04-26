-- V3: products
CREATE TABLE products (
  id             BIGSERIAL PRIMARY KEY,
  cooperative_id BIGINT REFERENCES cooperatives(id),
  name           VARCHAR(255) NOT NULL,
  category       VARCHAR(50),
  description    TEXT,
  price_per_unit NUMERIC(10,2),
  unit           VARCHAR(20),    -- L | kg | unit
  stock_qty      INTEGER DEFAULT 0,
  image_url      VARCHAR(500),
  ai_sheet_fr    TEXT,           -- AI-generated French product sheet
  ai_sheet_en    TEXT,           -- AI-generated English product sheet
  active         BOOLEAN DEFAULT TRUE,
  created_at     TIMESTAMP DEFAULT NOW()
);
