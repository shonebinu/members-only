import pool from "./pool.js";

async function createUser(name: string, email: string, passwordHash: string) {
  await pool.query(
    "INSERT INTO users (name, email, password_hash) VALUES ($1, $2, $3)",
    [name, email, passwordHash],
  );
}

async function createMessage(user_id: number, title: string, body: string) {
  await pool.query(
    "INSERT INTO messages (user_id, title, body) VALUES ($1, $2, $3)",
    [user_id, title, body],
  );
}

async function readMessages() {
  const { rows } = await pool.query(
    `SELECT 
      users.name AS author_name,
      messages.id AS msg_id,
      messages.title,
      messages.body,
      TO_CHAR(messages.created_at, 'DD-MM-YYYY') AS created_at
    FROM users
    JOIN messages ON users.id = messages.user_id
    ORDER BY messages.created_at DESC
    `,
  );
  return rows;
}

async function joinClub(user_id: number) {
  await pool.query("UPDATE users SET membership_status = TRUE WHERE id = $1", [
    user_id,
  ]);
}

async function deleteMessage(msg_id: Number) {
  await pool.query("DELETE FROM messages WHERE id = $1", [msg_id]);
}

export default {
  createUser,
  createMessage,
  readMessages,
  joinClub,
  deleteMessage,
};
