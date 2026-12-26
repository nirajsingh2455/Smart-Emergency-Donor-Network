const express = require("express");
const db = require("../config/database");
const router = express.Router();

const groups = ["A+", "A-", "B+", "B-", "O+", "O-", "AB+", "AB-"];
const fields = ["name", "blood_group", "age", "gender", "city", "last_donation", "address", "phone"];

function validateDonor(body) {
  const errors = [];
  if (!body.name || !String(body.name).trim()) errors.push("Name is required.");
  if (!groups.includes(body.blood_group)) errors.push("Select a valid blood group.");
  if (body.age !== "" && body.age != null && (!Number.isInteger(Number(body.age)) || Number(body.age) < 18 || Number(body.age) > 65)) {
    errors.push("Age must be between 18 and 65.");
  }
  if (body.phone && !/^[0-9+\-\s]{7,15}$/.test(String(body.phone))) errors.push("Enter a valid phone number.");
  return errors;
}

router.get("/", async (req, res) => {
  try {
    const search = String(req.query.search || "").trim();
    const group = String(req.query.blood_group || "").trim();
    let sql = "SELECT id, name, blood_group, age, gender, city, last_donation, address, phone FROM donors WHERE 1=1";
    const params = [];
    if (search) {
      sql += " AND (name LIKE ? OR city LIKE ? OR blood_group LIKE ? OR phone LIKE ?)";
      const term = `%${search}%`;
      params.push(term, term, term, term);
    }
    if (group && groups.includes(group)) { sql += " AND blood_group = ?"; params.push(group); }
    sql += " ORDER BY id DESC";
    const [rows] = await db.execute(sql, params);
    res.json(rows);
  } catch (error) {
    console.error("List donors:", error.message);
    res.status(500).json({ message: "Could not load donors. Check the database connection and donors table." });
  }
});

router.get("/:id", async (req, res) => {
  try {
    const [rows] = await db.execute("SELECT * FROM donors WHERE id = ?", [req.params.id]);
    if (!rows.length) return res.status(404).json({ message: "Donor not found." });
    res.json(rows[0]);
  } catch (error) {
    res.status(500).json({ message: "Could not load donor." });
  }
});

router.post("/", async (req, res) => {
  const errors = validateDonor(req.body || {});
  if (errors.length) return res.status(400).json({ message: errors.join(" ") });
  try {
    const d = req.body;
    const [result] = await db.execute(
      `INSERT INTO donors (${fields.join(", ")}) VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      [String(d.name).trim(), d.blood_group, d.age || null, d.gender || null, d.city || null,
       d.last_donation || null, d.address || null, d.phone || null]
    );
    res.status(201).json({ message: "Donor added successfully.", id: result.insertId });
  } catch (error) {
    console.error("Add donor:", error.message);
    res.status(500).json({ message: "Could not add donor." });
  }
});

router.put("/:id", async (req, res) => {
  const errors = validateDonor(req.body || {});
  if (errors.length) return res.status(400).json({ message: errors.join(" ") });
  try {
    const d = req.body;
    const [result] = await db.execute(
      `UPDATE donors SET name=?, blood_group=?, age=?, gender=?, city=?, last_donation=?, address=?, phone=? WHERE id=?`,
      [String(d.name).trim(), d.blood_group, d.age || null, d.gender || null, d.city || null,
       d.last_donation || null, d.address || null, d.phone || null, req.params.id]
    );
    if (!result.affectedRows) return res.status(404).json({ message: "Donor not found or no changes made." });
    res.json({ message: "Donor updated successfully." });
  } catch (error) {
    console.error("Update donor:", error.message);
    res.status(500).json({ message: "Could not update donor." });
  }
});

router.delete("/:id", async (req, res) => {
  try {
    const [result] = await db.execute("DELETE FROM donors WHERE id = ?", [req.params.id]);
    if (!result.affectedRows) return res.status(404).json({ message: "Donor not found." });
    res.json({ message: "Donor deleted successfully." });
  } catch (error) {
    res.status(500).json({ message: "Could not delete donor." });
  }
});

module.exports = router;
