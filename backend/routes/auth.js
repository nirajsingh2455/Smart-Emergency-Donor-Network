const express = require("express");
const bcrypt = require("bcryptjs");
const db = require("../config/database");
const router = express.Router();

router.post("/login", async (req, res) => {
  try {
    const { username, password } = req.body || {};
    if (!username || !password) {
      return res.status(400).json({ message: "Username and password are required." });
    }
    const [rows] = await db.execute(
      "SELECT id, username, password_hash FROM app_users WHERE username = ? LIMIT 1",
      [username.trim()]
    );
    if (!rows.length || !(await bcrypt.compare(password, rows[0].password_hash))) {
      return res.status(401).json({ message: "Invalid username or password." });
    }
    req.session.user = { id: rows[0].id, username: rows[0].username };
    res.json({ message: "Login successful.", user: req.session.user });
  } catch (error) {
    console.error("Login error:", error.message);
    res.status(500).json({ message: "Unable to log in right now." });
  }
});

router.get("/me", (req, res) => {
  if (!req.session.user) return res.status(401).json({ message: "Not logged in." });
  res.json({ user: req.session.user });
});

router.post("/logout", (req, res) => {
  req.session.destroy((err) => {
    if (err) return res.status(500).json({ message: "Could not log out." });
    res.clearCookie("connect.sid");
    res.json({ message: "Logged out." });
  });
});

module.exports = router;
