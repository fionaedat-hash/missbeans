import { sql } from "~/db";

/**
 * Creates the auth and favorites tables if they don't already exist.
 * Safe to call multiple times — uses IF NOT EXISTS.
 *
 * Tables:
 *   users       — id, email, password_hash, name, created_at
 *   sessions    — id, user_id, created_at, expires_at
 *   favorites   — user_id, cafe_id, created_at (composite PK)
 */
export async function ensureTables() {
  const s = sql();

  await s`
    CREATE TABLE IF NOT EXISTS users (
      id SERIAL PRIMARY KEY,
      email VARCHAR(255) UNIQUE NOT NULL,
      password_hash VARCHAR(255) NOT NULL,
      name VARCHAR(255),
      created_at TIMESTAMP DEFAULT NOW()
    )
  `;

  await s`
    CREATE TABLE IF NOT EXISTS sessions (
      id VARCHAR(255) PRIMARY KEY,
      user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
      created_at TIMESTAMP DEFAULT NOW(),
      expires_at TIMESTAMP NOT NULL
    )
  `;

  await s`
    CREATE TABLE IF NOT EXISTS favorites (
      user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
      cafe_id VARCHAR(100) NOT NULL,
      created_at TIMESTAMP DEFAULT NOW(),
      PRIMARY KEY (user_id, cafe_id)
    )
  `;

  await s`
    CREATE TABLE IF NOT EXISTS subscriptions (
      id SERIAL PRIMARY KEY,
      user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
      stripe_customer_id VARCHAR(255),
      stripe_subscription_id VARCHAR(255),
      status VARCHAR(50) DEFAULT 'inactive',
      plan VARCHAR(50),
      current_period_end TIMESTAMP,
      created_at TIMESTAMP DEFAULT NOW()
    )
  `;
}
