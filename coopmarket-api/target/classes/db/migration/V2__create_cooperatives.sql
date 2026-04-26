-- V2: cooperatives
CREATE TABLE cooperatives (
  id               BIGSERIAL PRIMARY KEY,
  user_id          BIGINT REFERENCES users(id) UNIQUE,
  name             VARCHAR(255) NOT NULL,
  region           VARCHAR(100),
  product_category VARCHAR(50),
  description      TEXT,
  certifications   TEXT,          -- stored as comma-separated string
  logo_url         VARCHAR(500),
  coop_score       INTEGER DEFAULT 0,
  verified         BOOLEAN DEFAULT FALSE,
  created_at       TIMESTAMP DEFAULT NOW()
);
