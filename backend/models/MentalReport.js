const mongoose = require("mongoose");

const ScoreSchema = new mongoose.Schema({
  pct:   { type: Number, default: 0 },
  score: { type: Number, default: 0 },
  max:   { type: Number, default: 0 },
  level: {
    label: { type: String, default: "Unknown" },
    color: { type: String, default: "#888" },
    emoji: { type: String, default: "—" },
  },
}, { _id: false });

const MentalReportSchema = new mongoose.Schema({
  userId: { type: String, required: true, index: true },

  // All category scores
  scores: {
    depression:  ScoreSchema,
    anxiety:     ScoreSchema,
    adhd:        ScoreSchema,
    bipolar:     ScoreSchema,
    ptsd:        ScoreSchema,
    ocd:         ScoreSchema,
    work_stress: ScoreSchema,
    sleep:       ScoreSchema,
    social:      ScoreSchema,
    safety:      ScoreSchema,
    support:     ScoreSchema,
  },

  // Top-level for easy querying & sorting
  depressionScore:  { type: Number, default: 0 },
  anxietyScore:     { type: Number, default: 0 },
  adhdScore:        { type: Number, default: 0 },
  bipolarScore:     { type: Number, default: 0 },
  ptsdScore:        { type: Number, default: 0 },
  ocdScore:         { type: Number, default: 0 },
  workStressScore:  { type: Number, default: 0 },
  sleepScore:       { type: Number, default: 0 },
  socialScore:      { type: Number, default: 0 },

  // Severity labels
  depressionLevel:  { type: String, default: "Unknown" },
  anxietyLevel:     { type: String, default: "Unknown" },

  // Raw answers (stored for AI re-analysis later)
  answers: { type: mongoose.Schema.Types.Mixed, default: {} },

}, { timestamps: true });

module.exports = mongoose.model("MentalReport", MentalReportSchema);
