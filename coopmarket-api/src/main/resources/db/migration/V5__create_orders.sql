-- V5: orders
CREATE TABLE orders (
  id             BIGSERIAL PRIMARY KEY,
  rfq_id         BIGINT REFERENCES rfqs(id) UNIQUE,
  cooperative_id BIGINT REFERENCES cooperatives(id),
  buyer_id       BIGINT REFERENCES users(id),
  total_price    NUMERIC(10,2),
  status         VARCHAR(20) DEFAULT 'CONFIRMED',  -- CONFIRMED | SHIPPED | DELIVERED
  created_at     TIMESTAMP DEFAULT NOW()
);
