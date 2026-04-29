const express = require("express");
const router  = express.Router();
const MentalReport = require("../models/MentalReport");

// ── GET questions (kept for backward compat) ──────────────────────────────────
router.get("/questions", (req, res) => {
  res.json({ message: "Use the new chat-style assessment in the frontend." });
});

// ── POST /submit — save survey result ─────────────────────────────────────────
router.post("/submit", async (req, res) => {
  try {
    const { userId, answers, scores } = req.body;

    if (!userId) return res.status(400).json({ message: "userId required" });

    // Build report object
    const reportData = {
      userId,
      answers: answers || {},
      scores:  scores  || {},
      // Extract top-level scores for easy querying
      depressionScore: scores?.depression?.pct  || 0,
      anxietyScore:    scores?.anxiety?.pct     || 0,
      adhdScore:       scores?.adhd?.pct        || 0,
      bipolarScore:    scores?.bipolar?.pct      || 0,
      ptsdScore:       scores?.ptsd?.pct         || 0,
      ocdScore:        scores?.ocd?.pct          || 0,
      workStressScore: scores?.work_stress?.pct  || 0,
      sleepScore:      scores?.sleep?.pct        || 0,
      socialScore:     scores?.social?.pct       || 0,
      // Severity levels
      depressionLevel: scores?.depression?.level?.label || "Unknown",
      anxietyLevel:    scores?.anxiety?.level?.label    || "Unknown",
      createdAt:       new Date(),
    };

    const report = await MentalReport.create(reportData);
    res.status(201).json({ success: true, reportId: report._id });

  } catch (err) {
    console.error("Mental submit error:", err.message);
    res.status(500).json({ message: err.message });
  }
});

// ── GET /reports/:userId — fetch past reports ──────────────────────────────────
router.get("/reports/:userId", async (req, res) => {
  try {
    const reports = await MentalReport.find({ userId: req.params.userId })
      .sort({ createdAt: -1 })
      .limit(10)
      .select("-answers"); // don't send full answers, too heavy
    res.json(reports);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// ── GET /reports/:userId/latest — fetch latest report ─────────────────────────
router.get("/reports/:userId/latest", async (req, res) => {
  try {
    const report = await MentalReport.findOne({ userId: req.params.userId })
      .sort({ createdAt: -1 });
    if (!report) return res.status(404).json({ message: "No reports found" });
    res.json(report);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;