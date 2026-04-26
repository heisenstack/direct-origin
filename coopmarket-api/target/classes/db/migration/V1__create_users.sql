-- V1: users
CREATE TABLE users (
  id            BIGSERIAL PRIMARY KEY,
  email         VARCHAR(255) UNIQUE NOT NULL,
  password_hash VARCHAR(255) NOT NULL,
  role          VARCHAR(20) NOT NULL,  -- COOP | BUYER | ADMIN
  full_name     VARCHAR(255),
  phone         VARCHAR(20),
  created_at    TIMESTAMP DEFAULT NOW()
);
