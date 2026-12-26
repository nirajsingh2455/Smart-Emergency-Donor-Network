const express = require("express");
const db = require("../config/database");
const router = express.Router();

router.get("/", async (_req, res) => {
  try {
    const groups = ["A+", "A-", "B+", "B-", "O+", "O-", "AB+", "AB-"];
    const [totalRows] = await db.query("SELECT COUNT(*) AS total FROM donors");
    const [groupRows] = await db.query("SELECT blood_group, COUNT(*) AS total FROM donors GROUP BY blood_group");
    const counts = Object.fromEntries(groups.map(g => [g, 0]));
    groupRows.forEach(row => { if (Object.hasOwn(counts, row.blood_group)) counts[row.blood_group] = Number(row.total); });
    const [requestRows] = await db.query("SELECT COUNT(*) AS total FROM emergency_requests WHERE status = 'open'");
    const lowStock = Object.entries(counts).filter(([, count]) => count <= 3).map(([group]) => group);
    res.json({ totalDonors: Number(totalRows[0].total), groupCount: 8, emergencyRequests: Number(requestRows[0].total), counts, lowStock });
  } catch (error) {
    console.error("Dashboard:", error.message);
    res.status(500).json({ message: "Could not load dashboard statistics." });
  }
});

module.exports = router;
