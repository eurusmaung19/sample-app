const express = require("express");
const cors = require("cors");
const { Pool } = require("pg");
require("dotenv").config(); // load .env variables

const app = express();
app.use(express.json());

// 🔹 CORS: only allow your frontend
const corsOptions = {
  origin: "http://YOUR_FRONTEND_DOMAIN", // replace with your frontend URL, or use "*" for testing
};
app.use(cors(corsOptions));

// 🔹 Security middleware: require API key for all /api routes
app.use("/api", (req, res, next) => {
  const token = req.headers["x-api-key"];
  if (!token || token !== process.env.API_KEY) {
    return res.status(403).json({ message: "Forbidden" });
  }
  next();
});

// 🔹 PostgreSQL connection
const pool = new Pool({
  host: process.env.DB_HOST,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
  port: 5432,
});

// 🔹 Create users table if not exists
pool.query(`
  CREATE TABLE IF NOT EXISTS users (
    id SERIAL PRIMARY KEY,
    name VARCHAR(100)
  );
`);

// 🔹 API routes
app.get("/api/users", async (req, res) => {
  const result = await pool.query("SELECT * FROM users ORDER BY id ASC");
  res.json(result.rows);
});

app.post("/api/users", async (req, res) => {
  const { name } = req.body;
  await pool.query("INSERT INTO users (name) VALUES ($1)", [name]);
  res.json({ message: "User created" });
});

app.delete("/api/users/:id", async (req, res) => {
  const { id } = req.params;
  await pool.query("DELETE FROM users WHERE id = $1", [id]);
  res.json({ message: "User deleted" });
});

app.put("/api/users/:id", async (req, res) => {
  const { id } = req.params;
  const { name } = req.body;

  try {
    const result = await pool.query(
      "UPDATE users SET name = $1 WHERE id = $2 RETURNING *",
      [name, id]
    );

    if (result.rowCount === 0) {
      return res.status(404).json({ message: "User not found" });
    }

    res.json({ message: "User updated", user: result.rows[0] });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Internal server error" });
  }
});

app.listen(5000, () => {
  console.log("Backend running on port 5000");
});