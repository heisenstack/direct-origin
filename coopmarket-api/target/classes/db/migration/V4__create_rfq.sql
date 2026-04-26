-- V4: rfqs
CREATE TABLE rfqs (
  id                  BIGSERIAL PRIMARY KEY,
  buyer_id            BIGINT REFERENCES users(id),
  product_id          BIGINT REFERENCES products(id),
  quantity            INTEGER NOT NULL,
  message             TEXT,
  delivery_date       DATE,
  ai_suggested_price  NUMERIC(10,2),
  status              VARCHAR(20) DEFAULT 'PENDING',  -- PENDING | ACCEPTED | DECLINED | ORDERED
  created_at          TIMESTAMP DEFAULT NOW()
);
