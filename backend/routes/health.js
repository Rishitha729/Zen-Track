const express = require("express");
const HealthLog = require("../models/HealthLog");
const router = express.Router();

router.post("/log", async (req, res) => {
  try {
    const log = await HealthLog.create(req.body);
    res.json(log);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.get("/:userId", async (req, res) => {
  try {
    const logs = await HealthLog.find({ userId: req.params.userId }).sort({ createdAt: -1 });
    res.json(logs);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;