import "dotenv/config";
import pg from "pg";

const { Client } = pg;

const SQL = `
CREATE TABLE IF NOT EXISTS users (
  id INTEGER PRIMARY KEY GENERATED ALWAYS AS IDENTITY,
  name VARCHAR(255) NOT NULL,
  email VARCHAR(255) UNIQUE NOT NULL,
  password_hash VARCHAR(255) NOT NULL,
  membership_status BOOLEAN DEFAULT FALSE,
  is_admin BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS messages (
  id INTEGER PRIMARY KEY GENERATED ALWAYS AS IDENTITY,
  user_id INT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  title VARCHAR(255) NOT NULL,
  body TEXT NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
`;

const connectionString = process.env.DB_URL || process.argv[2];

if (!connectionString) {
  console.error(
    "Error: Please provide a connection URL as an argument or configure .env file.",
  );
  console.log(
    "Connection URL example: postgresql://<role_name>:<role_password>@<db_host>:5432/<db_name>",
  );
  process.exit(1);
}

console.log("Seeding...");

const { hostname } = new URL(connectionString);

const sslConfig = ["localhost", "127.0.0.1"].includes(hostname)
  ? false
  : { rejectUnauthorized: false };

const client = new Client({
  connectionString,
  ssl: sslConfig,
});

try {
  await client.connect();
  await client.query(SQL);
  console.log("Database seeded successfully.");
} catch (error) {
  console.log("Error seeding the database:", error);
} finally {
  await client.end();
}
