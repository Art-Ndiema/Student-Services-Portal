const express = require("express");
const router = express.Router();
const db = require("../config/db");
const bcrypt = require("bcryptjs");

// REGISTER
router.post("/register", async (req, res) => {
  const { name, email, password, department, year_level } = req.body;

  try {
    const hashed = await bcrypt.hash(password, 10);

    await db.query(
      "INSERT INTO students (name, email, password, department, year_level) VALUES (?, ?, ?, ?, ?)",
      [name, email, hashed, department, year_level]
    );

    res.json({ message: "Registration successful" });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// LOGIN
router.post("/login", async (req, res) => {
  const { email, password } = req.body;

  const [rows] = await db.query(
    "SELECT * FROM students WHERE email = ?",
    [email]
  );

  if (rows.length === 0) {
    return res.status(404).json({ error: "User not found" });
  }

  const user = rows[0];

  const valid = await bcrypt.compare(password, user.password);
  if (!valid) {
    return res.status(401).json({ error: "Invalid password" });
  }

  // Store session
  req.session.user = {
    id: user.id,
    role: user.role,
  };

  res.json({ message: "Login successful", role: user.role });
});

// LOGOUT
router.get("/logout", (req, res) => {
  req.session.destroy(() => {
    res.json({ message: "Logged out" });
  });
});

module.exports = router;
