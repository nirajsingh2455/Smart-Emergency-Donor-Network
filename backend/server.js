require("dotenv").config();
const express = require("express");
const session = require("express-session");
const bcrypt = require("bcryptjs");
const path = require("path");
const db = require("./config/database");
const { requireAuth } = require("./middleware/authMiddleware");

const app = express();
const PORT = Number(process.env.PORT || 3000);

app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(session({
  name: "bloodcare.sid",
  secret: process.env.SESSION_SECRET || "development-only-change-this-secret",
  resave: false,
  saveUninitialized: false,
  cookie: { httpOnly: true, sameSite: "lax", secure: false, maxAge: 8 * 60 * 60 * 1000 }
}));

app.use("/api/auth", require("./routes/auth"));
app.use("/api/donors", requireAuth, require("./routes/donors"));
app.use("/api/dashboard", requireAuth, require("./routes/dashboard"));
app.use("/api/emergency", requireAuth, require("./routes/emergency"));

app.use(express.static(path.join(__dirname, "../frontend")));

app.get("/", (_req, res) => res.sendFile(path.join(__dirname, "../frontend/index.html")));
app.get("/dashboard", requireAuth, (_req, res) => res.sendFile(path.join(__dirname, "../frontend/dashboard.html")));
app.get("/donors", requireAuth, (_req, res) => res.sendFile(path.join(__dirname, "../frontend/donors.html")));
app.get("/add-donor", requireAuth, (_req, res) => res.sendFile(path.join(__dirname, "../frontend/add-donor.html")));
app.get("/emergency", requireAuth, (_req, res) => res.sendFile(path.join(__dirname, "../frontend/emergency.html")));

async function initializeDatabase() {
  await db.query(`
    CREATE TABLE IF NOT EXISTS app_users (
      id INT NOT NULL AUTO_INCREMENT PRIMARY KEY,
      username VARCHAR(80) NOT NULL UNIQUE,
      password_hash VARCHAR(255) NOT NULL,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4
  `);
  await db.query(`
    CREATE TABLE IF NOT EXISTS emergency_requests (
      id INT NOT NULL AUTO_INCREMENT PRIMARY KEY,
      patient_name VARCHAR(120) NOT NULL,
      blood_group VARCHAR(5) NOT NULL,
      city VARCHAR(80) NOT NULL,
      contact_phone VARCHAR(20) DEFAULT NULL,
      status ENUM('open','fulfilled','cancelled') NOT NULL DEFAULT 'open',
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4
  `);
  const username = process.env.ADMIN_USERNAME || "admin";
  const password = process.env.ADMIN_PASSWORD;
  const [users] = await db.execute("SELECT id FROM app_users WHERE username = ?", [username]);
  if (!users.length) {
    if (!password || password === "ChangeMe_12345") {
      console.warn("Set a private ADMIN_PASSWORD in .env before using the application login.");
      return;
    }
    const hash = await bcrypt.hash(password, 12);
    await db.execute("INSERT INTO app_users (username, password_hash) VALUES (?, ?)", [username, hash]);
    console.log(`Created admin account '${username}' with a hashed password.`);
  }
}

initializeDatabase()
  .then(() => app.listen(PORT, () => console.log(`BloodCare running at http://localhost:${PORT}`)))
  .catch(error => {
    console.error("Startup failed. Confirm MySQL is running and .env database settings are correct.");
    console.error(error.message);
    process.exit(1);
  });
