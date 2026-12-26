const express = require("express");
const db = require("../config/database");
const router = express.Router();
const groups = ["A+", "A-", "B+", "B-", "O+", "O-", "AB+", "AB-"];

router.post("/search", async (req, res) => {
  try {
    const { blood_group, city } = req.body || {};
    if (!groups.includes(blood_group) || !city || !String(city).trim()) {
      return res.status(400).json({ message: "Select a blood group and enter a city." });
    }
    const [rows] = await db.execute(
      "SELECT id, name, blood_group, city, phone, last_donation FROM donors WHERE blood_group = ? AND city LIKE ? ORDER BY name",
      [blood_group, `%${String(city).trim()}%`]
    );
    res.json(rows);
  } catch (error) {
    res.status(500).json({ message: "Could not search donors." });
  }
});

router.post("/", async (req, res) => {
  try {
    const { patient_name, blood_group, city, contact_phone } = req.body || {};
    if (!patient_name || !groups.includes(blood_group) || !city) {
      return res.status(400).json({ message: "Patient name, blood group and city are required." });
    }
    const [result] = await db.execute(
      "INSERT INTO emergency_requests (patient_name, blood_group, city, contact_phone, status) VALUES (?, ?, ?, ?, 'open')",
      [String(patient_name).trim(), blood_group, String(city).trim(), contact_phone || null]
    );
    res.status(201).json({ message: "Emergency request saved.", id: result.insertId });
  } catch (error) {
    res.status(500).json({ message: "Could not save emergency request." });
  }
});

router.get("/", async (_req, res) => {
  try {
    const [rows] = await db.query("SELECT * FROM emergency_requests ORDER BY created_at DESC LIMIT 100");
    res.json(rows);
  } catch (error) {
    res.status(500).json({ message: "Could not load emergency requests." });
  }
});

module.exports = router;
