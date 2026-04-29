const express = require("express");
const router = express.Router();
const fetch = require("node-fetch");

const GROQ_API_KEY = process.env.GROQ_API_KEY;
const GROQ_ENDPOINT = "https://api.groq.com/openai/v1/chat/completions";
const MODEL = "llama-3.3-70b-versatile";

// ── Helper: call Groq ─────────────────────────────────────────────────────────
const callGroq = async (systemPrompt, userMessage, maxTokens = 1024) => {
  const response = await fetch(GROQ_ENDPOINT, {
    method: "POST",
    headers: {
      "Authorization": `Bearer ${GROQ_API_KEY}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      model: MODEL,
      max_tokens: maxTokens,
      temperature: 0.7,
      messages: [
        { role: "system", content: systemPrompt },
        { role: "user", content: userMessage },
      ],
    }),
  });

  const data = await response.json();
  if (data.error) throw new Error(data.error.message);
  return data.choices?.[0]?.message?.content || "";
};

// ── Route 1: Chat support ─────────────────────────────────────────────────────
router.post("/chat", async (req, res) => {
  const { message, messages } = req.body;

  const userMessage =
    message ||
    (Array.isArray(messages) && messages[messages.length - 1]?.content);

  if (!userMessage) return res.status(400).json({ error: "Message required" });

  try {
    const reply = await callGroq(
      "You are Zen, a calm and empathetic mental health support companion. You are multilingual — always respond in the same language the user writes in. Give warm, supportive, short responses. Never diagnose. Encourage professional help when needed.",
      userMessage,
      512
    );
    res.json({ reply });
  } catch (err) {
    console.error("Groq chat error:", err.message);
    res.status(500).json({ error: "AI chat failed", details: err.message });
  }
});

// ── Route 2: Mental Health Assessment Analysis ────────────────────────────────
router.post("/analyze", async (req, res) => {
  const { answers, scores } = req.body;
  if (!answers || !scores)
    return res.status(400).json({ error: "answers and scores required" });

  const CAT_LABELS = {
    depression:  "Depression",
    anxiety:     "Anxiety",
    adhd:        "ADHD / Focus",
    bipolar:     "Bipolar",
    ptsd:        "PTSD / Trauma",
    ocd:         "OCD",
    work_stress: "Work / Burnout",
    sleep:       "Sleep",
    social:      "Social Wellbeing",
  };

  const scoresSummary = Object.entries(scores)
    .filter(([k]) => CAT_LABELS[k])
    .map(([cat, d]) => `${CAT_LABELS[cat]}: ${d.pct}% (${d.level?.label || "Unknown"})`)
    .join(", ");

  const prompt = `You are a professional mental health screening analyst. Analyze the following assessment scores and provide a detailed clinical-style report.

CALCULATED SCORES:
${scoresSummary}

Please provide a thorough, compassionate, professional mental health analysis with these sections:

**Overall Summary**
3-4 sentences overview of the person's current mental health status.

**Key Findings**
For each area showing Moderate or higher severity, explain what it clinically indicates.

**Priority Concerns**
Top 2-3 areas needing immediate attention with reasoning.

**Personalized Recommendations**
Specific actionable steps — both self-help and when to seek professional help.

**Important Note**
Compassionate reminder that this is a screening tool and professional consultation is recommended.

Write warmly and professionally. Avoid cold medical jargon.`;

  try {
    const analysis = await callGroq(
      "You are a professional mental health analyst providing compassionate, accurate screening reports.",
      prompt,
      1500
    );
    res.json({ analysis });
  } catch (err) {
    console.error("Groq analysis error:", err.message);
    res.status(500).json({ error: "AI analysis failed", details: err.message });
  }
});

module.exports = router;
