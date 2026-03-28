const mongoose = require("mongoose");

const healthLogSchema = new mongoose.Schema({
  userId:    { type: mongoose.Schema.Types.ObjectId, ref: "User" },
  type:      { type: String, enum: ["mood", "sleep", "workout"] },
  value:     { type: mongoose.Schema.Types.Mixed },
  note:      { type: String },
  createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model("HealthLog", healthLogSchema);