import { useState, useEffect, useRef } from "react";
import {
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell,
  RadarChart, Radar, PolarGrid, PolarAngleAxis,
} from "recharts";
import "./MentalHealth.css";

const BACKEND_API = import.meta.env.VITE_API_URL || "http://localhost:5000";

// ─── ALL QUESTIONS ────────────────────────────────────────────────────────────
const ALL_QUESTIONS = [
  { id: "intro1", category: null, bot: "Hey! I'm Zen 🌿 — your mental wellness companion. How are you feeling right now?", type: "emoji",
    options: [{ label: "😊 Pretty good", value: "good" }, { label: "😐 Okay I guess", value: "okay" }, { label: "😔 Not great", value: "low" }, { label: "😰 Really struggling", value: "bad" }] },
  { id: "intro2", category: "duration", bot: "Got it. How long have you been feeling this way?", type: "choice",
    options: [{ label: "Just a few days", value: "few_days" }, { label: "A couple of weeks", value: "weeks" }, { label: "About a month", value: "month" }, { label: "Several months", value: "months" }, { label: "Over a year", value: "year_plus" }] },

  // DEPRESSION
  { id: "dep1", category: "depression", type: "scale4", bot: "Over the last 2 weeks — have you lost interest or pleasure in things you used to enjoy?" },
  { id: "dep2", category: "depression", type: "scale4", bot: "Have you been feeling down, hopeless, or empty?" },
  { id: "dep3", category: "depression", type: "scale4", bot: "Have you felt tired or had very little energy — even without doing much?" },
  { id: "dep4", category: "depression", type: "scale4", bot: "Have you had trouble concentrating — on work, reading, or even watching TV?" },
  { id: "dep5", category: "depression", type: "scale4", bot: "Have you been feeling bad about yourself — like you've failed or let people down?" },
  { id: "dep6", category: "depression", type: "scale4", bot: "Has your appetite changed significantly — eating too little or too much?" },
  { id: "dep7", category: "depression", type: "scale4", bot: "Have you been moving or speaking more slowly — or feeling physically restless inside?" },

  // ANXIETY
  { id: "anx1", category: "anxiety", type: "scale4", bot: "Let's check on anxiety. Have you been feeling nervous, anxious, or on edge?" },
  { id: "anx2", category: "anxiety", type: "scale4", bot: "Do you find yourself worrying about many different things and can't seem to stop?" },
  { id: "anx3", category: "anxiety", type: "scale4", bot: "Do you feel a sense of dread — like something awful might happen?" },
  { id: "anx4", category: "anxiety", type: "scale4", bot: "Have you been getting easily annoyed or irritable with people around you?" },
  { id: "anx5", category: "anxiety", type: "scale4", bot: "Do you have trouble relaxing — even when you have free time?" },

  // ADHD
  { id: "adhd1", category: "adhd", type: "scale4", bot: "Now a few focus questions. Do you find it hard to sustain attention on tasks — even ones you want to do?" },
  { id: "adhd2", category: "adhd", type: "scale4", bot: "Do you often act impulsively — saying or doing things without thinking them through?" },
  { id: "adhd3", category: "adhd", type: "scale4", bot: "Do you frequently lose things, forget appointments, or miss important tasks?" },
  { id: "adhd4", category: "adhd", type: "scale4", bot: "Do you feel mentally restless — like your brain constantly jumps from one thing to another?" },
  { id: "adhd5", category: "adhd", type: "scale4", bot: "Do you struggle to start tasks, even when you know they're important?" },

  // BIPOLAR
  { id: "bp1", category: "bipolar", type: "scale4", bot: "Mood questions now. Have you had periods of unusually high energy — needing very little sleep but still feeling great?" },
  { id: "bp2", category: "bipolar", type: "scale4", bot: "Do your moods shift dramatically — between feeling on top of the world and feeling completely hopeless?" },
  { id: "bp3", category: "bipolar", type: "scale4", bot: "During high-energy periods, do you talk much faster, have racing thoughts, or feel invincible?" },
  { id: "bp4", category: "bipolar", type: "scale4", bot: "Have you made impulsive decisions during high periods — overspending, risky behavior — that you later regretted?" },

  // PTSD
  { id: "ptsd1", category: "ptsd", type: "scale4", bot: "Have you experienced something traumatic that still bothers you — flashbacks, nightmares, or intrusive memories?" },
  { id: "ptsd2", category: "ptsd", type: "scale4", bot: "Do you avoid people, places, or situations that remind you of a past painful experience?" },
  { id: "ptsd3", category: "ptsd", type: "scale4", bot: "Do you feel constantly on guard or easily startled — like you're always waiting for something bad?" },

  // OCD
  { id: "ocd1", category: "ocd", type: "scale4", bot: "Do you have recurring unwanted thoughts or images that are very hard to get rid of?" },
  { id: "ocd2", category: "ocd", type: "scale4", bot: "Do you feel compelled to repeat certain actions — checking, counting, cleaning — to reduce anxiety?" },
  { id: "ocd3", category: "ocd", type: "scale4", bot: "Do these thoughts or repetitive behaviors interfere significantly with your daily life?" },

  // WORK / BURNOUT
  { id: "wrk1", category: "work_stress", type: "scale4", bot: "Work or studies now. Do you feel overwhelmed by your responsibilities?" },
  { id: "wrk2", category: "work_stress", type: "scale4", bot: "Do you feel emotionally drained and detached — like nothing matters anymore?" },
  { id: "wrk3", category: "work_stress", type: "scale4_reverse", bot: "Are you able to truly switch off and relax after work or studies?" },

  // SLEEP
  { id: "slp1", category: "sleep", type: "scale4", bot: "Sleep questions. Do you have trouble falling asleep or staying asleep?" },
  { id: "slp2", category: "sleep", type: "scale4_reverse", bot: "Do you feel refreshed after a full night of sleep?" },
  { id: "slp3", category: "sleep", type: "scale4", bot: "Do you feel excessively sleepy during the day even after sleeping enough?" },

  // SOCIAL
  { id: "soc1", category: "social", type: "scale4", bot: "Do you feel lonely or disconnected from the people around you?" },
  { id: "soc2", category: "social", type: "scale4", bot: "Do you find it hard to trust others or open up emotionally?" },

  // SAFETY & SUPPORT
  { id: "cls1", category: "safety", type: "scale4", sensitive: true, bot: "One important question — have you had any thoughts of harming yourself or feeling like you'd be better off not being here?" },
  { id: "cls2", category: "support", type: "scale4_reverse", bot: "Finally — do you have people in your life you can talk to openly when things get tough?" },
];

const SCALE4_OPTIONS = [
  { label: "Not at all", value: 0 },
  { label: "Several days", value: 1 },
  { label: "More than half the days", value: 2 },
  { label: "Nearly every day", value: 3 },
];

const SCALE4_LABELS = ["Not at all", "Several days", "More than half the days", "Nearly every day"];

const CAT_LABELS = {
  depression: "Depression", anxiety: "Anxiety", adhd: "ADHD / Focus",
  bipolar: "Bipolar", ptsd: "PTSD / Trauma", ocd: "OCD",
  work_stress: "Work / Burnout", sleep: "Sleep", social: "Social Wellbeing",
};

// ─── BASIC SCORING (for charts) ───────────────────────────────────────────────
const scoreAnswers = (answers) => {
  const cats = {};
  ALL_QUESTIONS.forEach((q) => {
    if (!q.category || q.type === "emoji" || q.type === "choice") return;
    const val   = answers[q.id] ?? 0;
    const score = q.type === "scale4_reverse" ? 3 - val : val;
    if (!cats[q.category]) cats[q.category] = { total: 0, max: 0 };
    cats[q.category].total += score;
    cats[q.category].max   += 3;
  });
  const results = {};
  Object.entries(cats).forEach(([cat, data]) => {
    const pct = data.max > 0 ? Math.round((data.total / data.max) * 100) : 0;
    results[cat] = { pct, level: getLevel(pct) };
  });
  return results;
};

const getLevel = (pct) => {
  if (pct <= 20) return { label: "Minimal",           color: "#22c55e", emoji: "✅" };
  if (pct <= 40) return { label: "Mild",              color: "#84cc16", emoji: "🟡" };
  if (pct <= 60) return { label: "Moderate",          color: "#f59e0b", emoji: "🟠" };
  if (pct <= 80) return { label: "Moderately Severe", color: "#f97316", emoji: "🔴" };
  return             { label: "Severe",            color: "#ef4444", emoji: "🆘" };
};

// ─── BUILD PROMPT FOR AI ──────────────────────────────────────────────────────
const buildAIPrompt = (answers, scores) => {
  // Build readable Q&A summary
  const qaLines = ALL_QUESTIONS.map((q) => {
    if (q.type === "emoji" || q.type === "choice") {
      const opt = q.options?.find(o => o.value === answers[q.id]);
      return `Q: ${q.bot}\nA: ${opt?.label || "Not answered"}`;
    }
    if (q.type === "scale4" || q.type === "scale4_reverse") {
      const val = answers[q.id] ?? 0;
      return `Q: ${q.bot}\nA: ${SCALE4_LABELS[val]} (score: ${val}/3)`;
    }
    return null;
  }).filter(Boolean).join("\n\n");

  const scoresSummary = Object.entries(scores)
    .filter(([k]) => CAT_LABELS[k])
    .map(([cat, d]) => `${CAT_LABELS[cat]}: ${d.pct}% (${d.level.label})`)
    .join(", ");

  return `You are a professional mental health screening analyst. Analyze the following patient responses from a comprehensive mental health screening assessment and provide a detailed clinical-style report.

SCREENING RESPONSES:
${qaLines}

CALCULATED SCORES:
${scoresSummary}

Please provide a thorough, compassionate, professional mental health analysis report with the following sections:

1. **Overall Summary** — A 3-4 sentence overview of the person's current mental health status based on all responses.

2. **Key Findings** — For each area that shows Moderate or higher severity, explain what the responses indicate clinically. Be specific about which symptoms are most concerning and why.

3. **Disorder Risk Assessment** — For Depression, Anxiety, ADHD, Bipolar, PTSD, OCD, Work Burnout, Sleep Issues — briefly state the risk level and one key clinical observation for each.

4. **Priority Concerns** — List the top 2-3 areas that need immediate attention, with clinical reasoning.

5. **Personalized Recommendations** — Specific, actionable steps the person can take. Include both self-help strategies and when to seek professional help for each concern.

6. **Important Note** — A compassionate reminder that this is a screening tool and professional consultation is recommended.

Write in a warm, professional tone — like a caring clinical psychologist writing to a patient. Avoid being cold or robotic. Use empathetic language. Do not use excessive medical jargon. Format with clear headers using **bold**.`;
};

// ─── AI ANALYSIS CALL ─────────────────────────────────────────────────────────
const getAIAnalysis = async (answers, scores) => {
  const prompt = buildAIPrompt(answers, scores);

  const response = await fetch("https://api.anthropic.com/v1/messages", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      model: "claude-sonnet-4-20250514",
      max_tokens: 1000,
      messages: [{ role: "user", content: prompt }],
    }),
  });

  const data = await response.json();
  const text = data.content?.map(b => b.text || "").join("") || "";
  return text;
};

// ─── RENDER AI TEXT ───────────────────────────────────────────────────────────
const renderAIText = (text) => {
  if (!text) return null;
  return text.split("\n").map((line, i) => {
    if (!line.trim()) return <br key={i} />;
    // Bold headers like **Overall Summary**
    const parts = line.split(/\*\*(.*?)\*\*/g);
    return (
      <p key={i} className="mh-ai-line">
        {parts.map((part, j) =>
          j % 2 === 1 ? <strong key={j}>{part}</strong> : part
        )}
      </p>
    );
  });
};

// ─── MAIN COMPONENT ───────────────────────────────────────────────────────────
export default function MentalHealth({ user }) {
  const [phase,      setPhase]      = useState("intro");
  const [messages,   setMessages]   = useState([]);
  const [qIndex,     setQIndex]     = useState(0);
  const [answers,    setAnswers]    = useState({});
  const [scores,     setScores]     = useState(null);
  const [aiReport,   setAiReport]   = useState("");
  const [aiLoading,  setAiLoading]  = useState(false);
  const [aiError,    setAiError]    = useState(false);
  const [typing,     setTyping]     = useState(false);
  const bottomRef = useRef(null);

  useEffect(() => { bottomRef.current?.scrollIntoView({ behavior: "smooth" }); }, [messages, typing]);

  const startChat = () => {
    setPhase("chat"); setMessages([]); setQIndex(0);
    setAnswers({}); setScores(null); setAiReport(""); setAiError(false);
    setTimeout(() => askQuestion(0), 400);
  };

  const askQuestion = (idx) => {
    setTyping(true);
    setTimeout(() => {
      setTyping(false);
      setMessages((prev) => [...prev, { from: "bot", question: ALL_QUESTIONS[idx] }]);
    }, 750);
  };

  const handleAnswer = (q, option) => {
    const newAnswers = { ...answers, [q.id]: option.value };
    setAnswers(newAnswers);
    setMessages((prev) => [...prev, { from: "user", text: option.label }]);
    const next = qIndex + 1;
    if (next < ALL_QUESTIONS.length) { setQIndex(next); askQuestion(next); }
    else finishChat(newAnswers);
  };

  const finishChat = async (finalAnswers) => {
    setTyping(true);
    setTimeout(async () => {
      setTyping(false);
      setMessages((prev) => [...prev, {
        from: "bot", plain: true,
        text: "Thank you for sharing 💚 I'm now analyzing your responses with AI...",
      }]);

      const scored = scoreAnswers(finalAnswers);
      setScores(scored);

      // Save to backend
      try {
        await fetch(`${BACKEND_API}/api/mental/submit`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ userId: user?.id || "guest", answers: finalAnswers, scores: scored }),
        });
      } catch (e) { /* silent */ }

      // Show report page with AI loading
      setPhase("report");
      setAiLoading(true);

      // Get AI analysis
      try {
        const analysis = await getAIAnalysis(finalAnswers, scored);
        setAiReport(analysis);
      } catch (e) {
        console.error("AI analysis failed:", e);
        setAiError(true);
      } finally {
        setAiLoading(false);
      }
    }, 900);
  };

  const restart = () => {
    setPhase("intro"); setMessages([]); setScores(null);
    setAiReport(""); setAiError(false); setAnswers({}); setQIndex(0);
  };

  const currentQ = messages.filter((m) => m.from === "bot" && m.question).slice(-1)[0]?.question;
  const progress  = Math.round((qIndex / ALL_QUESTIONS.length) * 100);

  // ── INTRO ──────────────────────────────────────────────────────────────────
  if (phase === "intro") return (
    <div className="mh-wrap">
      <div className="mh-intro-card">
        <div className="mh-intro-icon">🌿</div>
        <h2>Mental Wellness Assessment</h2>
        <p>A comprehensive <strong>AI-powered</strong> screening covering 9 areas: Depression, Anxiety, ADHD, Bipolar, PTSD, OCD, Burnout, Sleep & Social wellbeing.</p>
        <div className="mh-intro-tags">
          <span>💬 Chat-style</span>
          <span>🤖 AI Analysis</span>
          <span>🧠 9 Disorders</span>
          <span>🔒 Private</span>
          <span>⏱️ 8–10 min</span>
        </div>
        <p className="mh-disclaimer">Screening tool only — not a clinical diagnosis. Please consult a professional if needed.</p>
        <button className="mh-start-btn" onClick={startChat}>Start Assessment →</button>
      </div>
    </div>
  );

  // ── CHAT ───────────────────────────────────────────────────────────────────
  if (phase === "chat") return (
    <div className="mh-chat-wrap">
      <div className="mh-chat-header">
        <span className="mh-bot-avatar">🌿</span>
        <div><strong>Zen</strong><span className="mh-online">● online</span></div>
        <div className="mh-progress-pill">{progress}%</div>
      </div>
      <div className="mh-progress-track">
        <div className="mh-progress-fill" style={{ width: `${progress}%` }} />
      </div>

      <div className="mh-chat-messages">
        {messages.map((msg, i) => (
          <div key={i} className={`mh-bubble-wrap ${msg.from}`}>
            {msg.from === "bot" && <span className="mh-mini-avatar">🌿</span>}
            <div className={`mh-bubble ${msg.from}`}>
              {msg.question ? msg.question.bot : msg.text}
            </div>
          </div>
        ))}
        {typing && (
          <div className="mh-bubble-wrap bot">
            <span className="mh-mini-avatar">🌿</span>
            <div className="mh-bubble bot mh-typing"><span /><span /><span /></div>
          </div>
        )}
        <div ref={bottomRef} />
      </div>

      {!typing && currentQ && (
        <div className="mh-answer-area">
          {(currentQ.type === "scale4" || currentQ.type === "scale4_reverse") && (
            <div className="mh-scale-options">
              {SCALE4_OPTIONS.map((opt) => (
                <button key={opt.value} className="mh-scale-btn" onClick={() => handleAnswer(currentQ, opt)}>
                  <span className="mh-scale-dot" style={{ background: ["#22c55e","#84cc16","#f59e0b","#ef4444"][opt.value] }} />
                  {opt.label}
                </button>
              ))}
            </div>
          )}
          {(currentQ.type === "emoji" || currentQ.type === "choice") && (
            <div className="mh-choice-options">
              {currentQ.options.map((opt) => (
                <button key={opt.value} className="mh-choice-btn" onClick={() => handleAnswer(currentQ, opt)}>{opt.label}</button>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );

  // ── REPORT ─────────────────────────────────────────────────────────────────
  if (phase === "report" && scores) {
    const mainCats  = ["depression","anxiety","adhd","bipolar","ptsd","ocd","work_stress","sleep","social"];
    const entries   = mainCats.filter((c) => scores[c]).map((c) => [c, scores[c]]);
    const safety    = scores["safety"];
    const support   = scores["support"];
    const barData   = entries.map(([cat, d]) => ({ name: CAT_LABELS[cat], score: d.pct, fill: d.level.color }));
    const radarData = entries.map(([cat, d]) => ({ subject: CAT_LABELS[cat], value: d.pct }));
    const topConcern = [...entries].sort((a, b) => b[1].pct - a[1].pct)[0];

    return (
      <div className="mh-report-wrap">
        <div className="mh-report-header">
          <h2>Your Wellness Report 🌿</h2>
          <p>AI-powered analysis across 9 mental health areas</p>
        </div>

        {safety && safety.pct > 50 && (
          <div className="mh-crisis-alert">
            🆘 <strong>We noticed you may be struggling deeply.</strong> Please reach out —<br />
            iCall: <strong>9152987821</strong> &nbsp;|&nbsp; Vandrevala Foundation: <strong>1860-2662-345</strong>
          </div>
        )}

        {/* Score Cards */}
        <div className="mh-score-grid">
          {entries.map(([cat, data]) => (
            <div key={cat} className="mh-score-card" style={{ borderTop: `4px solid ${data.level.color}` }}>
              <div className="mh-score-top">
                <span className="mh-score-emoji">{data.level.emoji}</span>
                <span className="mh-score-cat">{CAT_LABELS[cat]}</span>
              </div>
              <div className="mh-score-bar-wrap">
                <div className="mh-score-bar-fill" style={{ width: `${data.pct}%`, background: data.level.color }} />
              </div>
              <div className="mh-score-meta">
                <span style={{ color: data.level.color }}>{data.level.label}</span>
                <span>{data.pct}%</span>
              </div>
            </div>
          ))}
        </div>

        {/* Charts */}
        <div className="mh-chart-box">
          <h3>Severity Overview</h3>
          <ResponsiveContainer width="100%" height={240}>
            <BarChart data={barData} margin={{ top: 10, right: 10, left: -10, bottom: 55 }}>
              <XAxis dataKey="name" tick={{ fontSize: 10 }} angle={-35} textAnchor="end" />
              <YAxis domain={[0, 100]} tick={{ fontSize: 11 }} unit="%" />
              <Tooltip formatter={(v) => `${v}%`} />
              <Bar dataKey="score" radius={[6, 6, 0, 0]}>
                {barData.map((e, i) => <Cell key={i} fill={e.fill} />)}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>

        {radarData.length >= 3 && (
          <div className="mh-chart-box">
            <h3>Wellness Radar</h3>
            <ResponsiveContainer width="100%" height={280}>
              <RadarChart data={radarData}>
                <PolarGrid />
                <PolarAngleAxis dataKey="subject" tick={{ fontSize: 10 }} />
                <Radar dataKey="value" stroke="#2d6a4f" fill="#4ade80" fillOpacity={0.3} />
                <Tooltip formatter={(v) => `${v}%`} />
              </RadarChart>
            </ResponsiveContainer>
          </div>
        )}

        {/* AI Analysis Section */}
        <div className="mh-ai-box">
          <div className="mh-ai-header">
            <span>🤖</span>
            <h3>AI Clinical Analysis</h3>
          </div>

          {aiLoading && (
            <div className="mh-ai-loading">
              <div className="mh-ai-spinner" />
              <p>AI is analyzing your responses...<br /><span>This takes about 10–15 seconds</span></p>
            </div>
          )}

          {aiError && (
            <div className="mh-ai-error">
              ⚠️ AI analysis could not be loaded. Your score cards above still reflect your results accurately.
            </div>
          )}

          {!aiLoading && !aiError && aiReport && (
            <div className="mh-ai-content">
              {renderAIText(aiReport)}
            </div>
          )}
        </div>

        {support && (
          <div className="mh-support-note" style={{ borderColor: support.pct > 50 ? "#22c55e" : "#f59e0b" }}>
            {support.pct > 50 ? "💚 You have a good support system. Lean on them!" : "💛 Building social support matters. Consider opening up to someone you trust."}
          </div>
        )}

        <button className="mh-retake-btn" onClick={restart}>Retake Assessment</button>
      </div>
    );
  }

  return null;
}
