import { useState } from "react";
import {
  LineChart, Line, BarChart, Bar, XAxis, YAxis, Tooltip,
  ResponsiveContainer, Cell, AreaChart, Area,
} from "recharts";
import "./PhysicalHealth.css";

const API = import.meta.env.VITE_API_URL || "http://localhost:5000";

const TABS = [
  { id: "dashboard", label: "📊 Dashboard" },
  { id: "sleep",     label: "💤 Sleep" },
  { id: "water",     label: "💧 Water" },
  { id: "exercise",  label: "🏃 Exercise" },
  { id: "weight",    label: "⚖️ Weight" },
  { id: "vitals",    label: "❤️ Vitals" },
  { id: "symptoms",  label: "🩺 Symptoms" },
];

const EXERCISE_TYPES = ["Running", "Walking", "Cycling", "Swimming", "Yoga", "Gym", "HIIT", "Sports", "Other"];
const SYMPTOM_LIST   = ["Headache", "Fatigue", "Nausea", "Back pain", "Joint pain", "Chest pain", "Dizziness", "Shortness of breath", "Fever", "Insomnia"];

const today = () => new Date().toISOString().split("T")[0];
const fmtDate = (d) => new Date(d).toLocaleDateString("en-IN", { day: "numeric", month: "short" });

const usePHData = (userId) => {
  const [data, setData] = useState(() => {
    try { return JSON.parse(localStorage.getItem(`ph_${userId}`) || "{}"); }
    catch { return {}; }
  });

  const save = (key, entry) => {
    setData((prev) => {
      const updated = { ...prev, [key]: [...(prev[key] || []), entry] };
      localStorage.setItem(`ph_${userId}`, JSON.stringify(updated));
      return updated;
    });
  };

  return { data, save };
};

// ── NEW Fair Health Score ──────────────────────────────────────────────────
const calcHealthScore = (data) => {
  const recent = (arr, days = 7) =>
    (arr || []).filter(e => (Date.now() - new Date(e.date)) / 86400000 <= days);

  const scores = [];

  // Sleep (7-9hrs ideal)
  const sleepEntries = recent(data.sleep);
  if (sleepEntries.length) {
    const avg = sleepEntries.reduce((s, e) => s + e.hours, 0) / sleepEntries.length;
    scores.push(avg >= 7 && avg <= 9 ? 100 : avg >= 6 ? 75 : avg >= 5 ? 45 : 20);
  }

  // Water (8 glasses ideal)
  const waterEntries = recent(data.water);
  if (waterEntries.length) {
    const avg = waterEntries.reduce((s, e) => s + e.glasses, 0) / waterEntries.length;
    scores.push(avg >= 8 ? 100 : avg >= 6 ? 75 : avg >= 4 ? 50 : 25);
  }

  // Exercise (3+ times/week ideal)
  const exEntries = recent(data.exercise);
  if (exEntries.length) {
    scores.push(exEntries.length >= 5 ? 100 : exEntries.length >= 3 ? 75 : exEntries.length >= 1 ? 40 : 0);
  }

  // Vitals (HR 60-100 normal)
  const vitalEntries = recent(data.vitals);
  if (vitalEntries.length) {
    const last = vitalEntries[vitalEntries.length - 1];
    scores.push(last.heartRate >= 60 && last.heartRate <= 100 ? 100 : 50);
  }

  // Symptoms penalty
  const symptomEntries = recent(data.symptoms);
  if (symptomEntries.length) {
    const last = symptomEntries[symptomEntries.length - 1];
    const penalty = last.severity === 3 ? 30 : last.severity === 2 ? 15 : 5;
    scores.push(Math.max(0, 100 - penalty));
  }

  if (!scores.length) return null;
  return Math.min(100, Math.round(scores.reduce((a, b) => a + b, 0) / scores.length));
};

const scoreColor = (s) => s >= 80 ? "#22c55e" : s >= 60 ? "#84cc16" : s >= 40 ? "#f59e0b" : "#ef4444";
const scoreLabel = (s) => s >= 80 ? "Excellent" : s >= 60 ? "Good" : s >= 40 ? "Fair" : "Needs Attention";

export default function PhysicalHealth({ user }) {
  const userId = user?.id || "guest";
  const { data, save } = usePHData(userId);
  const [tab, setTab]     = useState("dashboard");
  const [toast, setToast] = useState("");

  const [sleep, setSleep]         = useState({ date: today(), hours: "", quality: 3, bedtime: "", wakeTime: "" });
  const [waterGlasses, setWaterGlasses] = useState(0);
  const [waterDate, setWaterDate] = useState(today());
  const [ex, setEx]               = useState({ date: today(), type: "Running", duration: "", calories: "", notes: "" });
  const [wt, setWt]               = useState({ date: today(), weight: "", unit: "kg" });
  const [vitals, setVitals]       = useState({ date: today(), heartRate: "", bpSys: "", bpDia: "", temp: "" });
  const [symptoms, setSymptoms]   = useState({ date: today(), selected: [], severity: 2, notes: "" });

  const showToast = (msg) => { setToast(msg); setTimeout(() => setToast(""), 2500); };

  const logSleep = () => {
    if (!sleep.hours) return;
    save("sleep", { ...sleep, hours: parseFloat(sleep.hours) });
    setSleep({ date: today(), hours: "", quality: 3, bedtime: "", wakeTime: "" });
    showToast("💤 Sleep logged!");
  };

  const logWater = () => {
    save("water", { date: waterDate, glasses: waterGlasses });
    showToast("💧 Water intake logged!");
  };

  const logExercise = () => {
    if (!ex.duration) return;
    save("exercise", { ...ex, duration: parseInt(ex.duration), calories: parseInt(ex.calories) || 0 });
    setEx({ date: today(), type: "Running", duration: "", calories: "", notes: "" });
    showToast("🏃 Exercise logged!");
  };

  const logWeight = () => {
    if (!wt.weight) return;
    save("weight", { ...wt, weight: parseFloat(wt.weight) });
    setWt({ date: today(), weight: "", unit: "kg" });
    showToast("⚖️ Weight logged!");
  };

  const logVitals = () => {
    if (!vitals.heartRate) return;
    save("vitals", { ...vitals, heartRate: parseInt(vitals.heartRate), bpSys: parseInt(vitals.bpSys), bpDia: parseInt(vitals.bpDia), temp: parseFloat(vitals.temp) });
    setVitals({ date: today(), heartRate: "", bpSys: "", bpDia: "", temp: "" });
    showToast("❤️ Vitals logged!");
  };

  const logSymptoms = () => {
    if (!symptoms.selected.length) return;
    save("symptoms", { ...symptoms });
    setSymptoms({ date: today(), selected: [], severity: 2, notes: "" });
    showToast("🩺 Symptoms logged!");
  };

  const toggleSymptom = (s) => {
    setSymptoms(prev => ({
      ...prev,
      selected: prev.selected.includes(s) ? prev.selected.filter(x => x !== s) : [...prev.selected, s],
    }));
  };

  const healthScore  = calcHealthScore(data);
  const recentSleep  = (data.sleep  || []).slice(-7);
  const recentWeight = (data.weight || []).slice(-10);
  const recentWater  = (data.water  || []).slice(-7);

  const calcStreak = () => {
    const allDates = new Set([
      ...(data.sleep    || []).map(e => e.date),
      ...(data.water    || []).map(e => e.date),
      ...(data.exercise || []).map(e => e.date),
    ]);
    let streak = 0;
    let d = new Date();
    while (true) {
      const ds = d.toISOString().split("T")[0];
      if (allDates.has(ds)) { streak++; d.setDate(d.getDate() - 1); }
      else break;
    }
    return streak;
  };

  const streak     = calcStreak();
  const lastWeight = (data.weight || []).slice(-1)[0]?.weight;
  const bmi        = lastWeight && user?.height ? (lastWeight / ((user.height / 100) ** 2)).toFixed(1) : null;

  return (
    <div className="ph-wrap">
      {toast && <div className="ph-toast">{toast}</div>}

      <div className="ph-tabs">
        {TABS.map(t => (
          <button key={t.id} className={`ph-tab ${tab === t.id ? "active" : ""}`} onClick={() => setTab(t.id)}>
            {t.label}
          </button>
        ))}
      </div>

      {/* ── DASHBOARD ── */}
      {tab === "dashboard" && (
        <div className="ph-content">
          <h2 className="ph-page-title">Physical Health Overview</h2>

          <div className="ph-score-banner" style={{ borderColor: healthScore ? scoreColor(healthScore) : "#e5e7eb" }}>
            {healthScore ? (
              <>
                <div className="ph-score-circle" style={{ background: `conic-gradient(${scoreColor(healthScore)} ${healthScore * 3.6}deg, #f0f0f0 0deg)` }}>
                  <div className="ph-score-inner">
                    <span className="ph-score-num">{healthScore}</span>
                    <span className="ph-score-label">/ 100</span>
                  </div>
                </div>
                <div className="ph-score-info">
                  <h3 style={{ color: scoreColor(healthScore) }}>{scoreLabel(healthScore)}</h3>
                  <p>Based only on what you've logged — fair score!</p>
                  {streak > 0 && <div className="ph-streak">🔥 {streak} day streak!</div>}
                </div>
              </>
            ) : (
              <div className="ph-score-empty">
                <span>📊</span>
                <p>Start logging to see your health score!</p>
              </div>
            )}
          </div>

          <div className="ph-stats-grid">
            <div className="ph-stat-card">
              <span className="ph-stat-icon">💤</span>
              <div>
                <div className="ph-stat-val">
                  {recentSleep.length ? `${(recentSleep.reduce((s,e) => s+e.hours,0)/recentSleep.length).toFixed(1)}h` : "—"}
                </div>
                <div className="ph-stat-name">Avg Sleep</div>
              </div>
            </div>
            <div className="ph-stat-card">
              <span className="ph-stat-icon">💧</span>
              <div>
                <div className="ph-stat-val">
                  {recentWater.length ? `${(recentWater.reduce((s,e) => s+e.glasses,0)/recentWater.length).toFixed(1)}` : "—"}
                </div>
                <div className="ph-stat-name">Avg Glasses/day</div>
              </div>
            </div>
            <div className="ph-stat-card">
              <span className="ph-stat-icon">🏃</span>
              <div>
                <div className="ph-stat-val">{(data.exercise || []).filter(e => (Date.now() - new Date(e.date)) / 86400000 <= 7).length}</div>
                <div className="ph-stat-name">Workouts this week</div>
              </div>
            </div>
            <div className="ph-stat-card">
              <span className="ph-stat-icon">⚖️</span>
              <div>
                <div className="ph-stat-val">{lastWeight ? `${lastWeight}kg` : "—"}</div>
                <div className="ph-stat-name">Current Weight</div>
              </div>
            </div>
          </div>

          {recentSleep.length > 1 && (
            <div className="ph-chart-box">
              <h3>💤 Sleep — Last 7 days</h3>
              <ResponsiveContainer width="100%" height={180}>
                <AreaChart data={recentSleep.map(e => ({ date: fmtDate(e.date), hours: e.hours }))}>
                  <XAxis dataKey="date" tick={{ fontSize: 11 }} />
                  <YAxis domain={[0, 12]} tick={{ fontSize: 11 }} unit="h" />
                  <Tooltip formatter={v => `${v}h`} />
                  <Area type="monotone" dataKey="hours" stroke="#6366f1" fill="#e0e7ff" strokeWidth={2} />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          )}

          {recentWeight.length > 1 && (
            <div className="ph-chart-box">
              <h3>⚖️ Weight Trend</h3>
              <ResponsiveContainer width="100%" height={180}>
                <LineChart data={recentWeight.map(e => ({ date: fmtDate(e.date), weight: e.weight }))}>
                  <XAxis dataKey="date" tick={{ fontSize: 11 }} />
                  <YAxis tick={{ fontSize: 11 }} unit="kg" />
                  <Tooltip formatter={v => `${v}kg`} />
                  <Line type="monotone" dataKey="weight" stroke="#f59e0b" strokeWidth={2} dot={{ fill: "#f59e0b" }} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          )}

          {recentWater.length > 1 && (
            <div className="ph-chart-box">
              <h3>💧 Water Intake — Last 7 days</h3>
              <ResponsiveContainer width="100%" height={160}>
                <BarChart data={recentWater.map(e => ({ date: fmtDate(e.date), glasses: e.glasses }))}>
                  <XAxis dataKey="date" tick={{ fontSize: 11 }} />
                  <YAxis tick={{ fontSize: 11 }} />
                  <Tooltip />
                  <Bar dataKey="glasses" radius={[6,6,0,0]}>
                    {recentWater.map((e, i) => <Cell key={i} fill={e.glasses >= 8 ? "#22c55e" : e.glasses >= 6 ? "#84cc16" : "#f59e0b"} />)}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>
      )}

      {/* ── SLEEP ── */}
      {tab === "sleep" && (
        <div className="ph-content">
          <h2 className="ph-page-title">💤 Sleep Tracker</h2>
          <div className="ph-form-card">
            <div className="ph-form-row">
              <label>Date</label>
              <input type="date" value={sleep.date} onChange={e => setSleep({...sleep, date: e.target.value})} />
            </div>
            <div className="ph-form-row">
              <label>Hours slept</label>
              <input type="number" step="0.5" min="0" max="24" placeholder="e.g. 7.5" value={sleep.hours} onChange={e => setSleep({...sleep, hours: e.target.value})} />
            </div>
            <div className="ph-form-row">
              <label>Bedtime</label>
              <input type="time" value={sleep.bedtime} onChange={e => setSleep({...sleep, bedtime: e.target.value})} />
            </div>
            <div className="ph-form-row">
              <label>Wake time</label>
              <input type="time" value={sleep.wakeTime} onChange={e => setSleep({...sleep, wakeTime: e.target.value})} />
            </div>
            <div className="ph-form-row">
              <label>Quality (1-5) &nbsp;<span className="ph-quality-val">{"⭐".repeat(sleep.quality)}</span></label>
              <input type="range" min="1" max="5" value={sleep.quality} onChange={e => setSleep({...sleep, quality: parseInt(e.target.value)})} />
            </div>
            <button className="ph-log-btn" onClick={logSleep}>Log Sleep</button>
          </div>
          {recentSleep.length > 0 && (
            <div className="ph-history">
              <h3>Recent Entries</h3>
              {[...recentSleep].reverse().map((e, i) => (
                <div key={i} className="ph-history-item">
                  <span className="ph-hist-date">{fmtDate(e.date)}</span>
                  <span className="ph-hist-val">{e.hours}h</span>
                  <span className="ph-hist-meta">{"⭐".repeat(e.quality)} {e.bedtime && `${e.bedtime} → ${e.wakeTime}`}</span>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* ── WATER ── */}
      {tab === "water" && (
        <div className="ph-content">
          <h2 className="ph-page-title">💧 Water Intake</h2>
          <div className="ph-form-card">
            <div className="ph-form-row">
              <label>Date</label>
              <input type="date" value={waterDate} onChange={e => setWaterDate(e.target.value)} />
            </div>
            <div className="ph-water-tracker">
              <p className="ph-water-count">{waterGlasses} / 8 glasses</p>
              <div className="ph-water-glasses">
                {Array.from({length: 8}).map((_, i) => (
                  <button key={i} className={`ph-glass ${i < waterGlasses ? "filled" : ""}`}
                    onClick={() => setWaterGlasses(i < waterGlasses ? i : i + 1)}>
                    💧
                  </button>
                ))}
              </div>
              <div className="ph-water-extra">
                <button className="ph-glass-btn" onClick={() => setWaterGlasses(Math.max(0, waterGlasses - 1))}>−</button>
                <span>{waterGlasses} glasses</span>
                <button className="ph-glass-btn" onClick={() => setWaterGlasses(waterGlasses + 1)}>+</button>
              </div>
            </div>
            <button className="ph-log-btn" onClick={logWater}>Log Water</button>
          </div>
          {recentWater.length > 0 && (
            <div className="ph-history">
              <h3>Recent Entries</h3>
              {[...recentWater].reverse().map((e, i) => (
                <div key={i} className="ph-history-item">
                  <span className="ph-hist-date">{fmtDate(e.date)}</span>
                  <span className="ph-hist-val">{e.glasses} glasses</span>
                  <span className="ph-hist-meta" style={{color: e.glasses >= 8 ? "#22c55e" : "#f59e0b"}}>
                    {e.glasses >= 8 ? "✅ Goal met!" : `${8 - e.glasses} more needed`}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* ── EXERCISE ── */}
      {tab === "exercise" && (
        <div className="ph-content">
          <h2 className="ph-page-title">🏃 Exercise Log</h2>
          <div className="ph-form-card">
            <div className="ph-form-row">
              <label>Date</label>
              <input type="date" value={ex.date} onChange={e => setEx({...ex, date: e.target.value})} />
            </div>
            <div className="ph-form-row">
              <label>Type</label>
              <select value={ex.type} onChange={e => setEx({...ex, type: e.target.value})}>
                {EXERCISE_TYPES.map(t => <option key={t}>{t}</option>)}
              </select>
            </div>
            <div className="ph-form-row">
              <label>Duration (mins)</label>
              <input type="number" min="1" placeholder="e.g. 30" value={ex.duration} onChange={e => setEx({...ex, duration: e.target.value})} />
            </div>
            <div className="ph-form-row">
              <label>Calories burned</label>
              <input type="number" min="0" placeholder="optional" value={ex.calories} onChange={e => setEx({...ex, calories: e.target.value})} />
            </div>
            <div className="ph-form-row">
              <label>Notes</label>
              <input type="text" placeholder="How did it feel?" value={ex.notes} onChange={e => setEx({...ex, notes: e.target.value})} />
            </div>
            <button className="ph-log-btn" onClick={logExercise}>Log Exercise</button>
          </div>
          {(data.exercise || []).length > 0 && (
            <div className="ph-history">
              <h3>Recent Workouts</h3>
              {[...(data.exercise || [])].reverse().slice(0, 10).map((e, i) => (
                <div key={i} className="ph-history-item">
                  <span className="ph-hist-date">{fmtDate(e.date)}</span>
                  <span className="ph-hist-val">{e.type}</span>
                  <span className="ph-hist-meta">{e.duration} min {e.calories ? `· ${e.calories} kcal` : ""}</span>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* ── WEIGHT ── */}
      {tab === "weight" && (
        <div className="ph-content">
          <h2 className="ph-page-title">⚖️ Weight & BMI</h2>
          <div className="ph-form-card">
            <div className="ph-form-row">
              <label>Date</label>
              <input type="date" value={wt.date} onChange={e => setWt({...wt, date: e.target.value})} />
            </div>
            <div className="ph-form-row">
              <label>Weight</label>
              <div style={{display:"flex", gap:"0.5rem"}}>
                <input type="number" step="0.1" min="0" placeholder="e.g. 70" value={wt.weight} onChange={e => setWt({...wt, weight: e.target.value})} />
                <select value={wt.unit} onChange={e => setWt({...wt, unit: e.target.value})} style={{width:"80px"}}>
                  <option>kg</option><option>lbs</option>
                </select>
              </div>
            </div>
            <button className="ph-log-btn" onClick={logWeight}>Log Weight</button>
          </div>
          {recentWeight.length > 0 && (
            <div className="ph-chart-box">
              <h3>Weight Trend</h3>
              <ResponsiveContainer width="100%" height={200}>
                <LineChart data={recentWeight.map(e => ({ date: fmtDate(e.date), weight: e.weight }))}>
                  <XAxis dataKey="date" tick={{ fontSize: 11 }} />
                  <YAxis tick={{ fontSize: 11 }} unit="kg" />
                  <Tooltip formatter={v => `${v}kg`} />
                  <Line type="monotone" dataKey="weight" stroke="#f59e0b" strokeWidth={2} dot={{ fill: "#f59e0b", r: 4 }} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>
      )}

      {/* ── VITALS ── */}
      {tab === "vitals" && (
        <div className="ph-content">
          <h2 className="ph-page-title">❤️ Vitals</h2>
          <div className="ph-form-card">
            <div className="ph-form-row">
              <label>Date</label>
              <input type="date" value={vitals.date} onChange={e => setVitals({...vitals, date: e.target.value})} />
            </div>
            <div className="ph-form-row">
              <label>Heart Rate (bpm)</label>
              <input type="number" min="30" max="220" placeholder="e.g. 72" value={vitals.heartRate} onChange={e => setVitals({...vitals, heartRate: e.target.value})} />
            </div>
            <div className="ph-form-row">
              <label>Blood Pressure (Sys/Dia)</label>
              <div style={{display:"flex", gap:"0.5rem"}}>
                <input type="number" placeholder="Systolic" value={vitals.bpSys} onChange={e => setVitals({...vitals, bpSys: e.target.value})} />
                <input type="number" placeholder="Diastolic" value={vitals.bpDia} onChange={e => setVitals({...vitals, bpDia: e.target.value})} />
              </div>
            </div>
            <div className="ph-form-row">
              <label>Temperature (°C)</label>
              <input type="number" step="0.1" placeholder="e.g. 98.6" value={vitals.temp} onChange={e => setVitals({...vitals, temp: e.target.value})} />
            </div>
            <button className="ph-log-btn" onClick={logVitals}>Log Vitals</button>
          </div>
          {(data.vitals || []).length > 0 && (
            <div className="ph-history">
              <h3>Recent Vitals</h3>
              {[...(data.vitals||[])].reverse().slice(0,7).map((e,i) => (
                <div key={i} className="ph-history-item">
                  <span className="ph-hist-date">{fmtDate(e.date)}</span>
                  <span className="ph-hist-val">❤️ {e.heartRate} bpm</span>
                  <span className="ph-hist-meta">{e.bpSys && `BP: ${e.bpSys}/${e.bpDia}`} {e.temp && `· ${e.temp}°C`}</span>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* ── SYMPTOMS ── */}
      {tab === "symptoms" && (
        <div className="ph-content">
          <h2 className="ph-page-title">🩺 Symptom Tracker</h2>
          <div className="ph-form-card">
            <div className="ph-form-row">
              <label>Date</label>
              <input type="date" value={symptoms.date} onChange={e => setSymptoms({...symptoms, date: e.target.value})} />
            </div>
            <label className="ph-label">Select symptoms</label>
            <div className="ph-symptom-grid">
              {SYMPTOM_LIST.map(s => (
                <button key={s} className={`ph-symptom-chip ${symptoms.selected.includes(s) ? "active" : ""}`}
                  onClick={() => toggleSymptom(s)}>
                  {s}
                </button>
              ))}
            </div>
            <div className="ph-form-row" style={{marginTop:"1rem"}}>
              <label>Severity: {["Mild","Moderate","Severe"][symptoms.severity - 1]}</label>
              <input type="range" min="1" max="3" value={symptoms.severity} onChange={e => setSymptoms({...symptoms, severity: parseInt(e.target.value)})} />
            </div>
            <div className="ph-form-row">
              <label>Notes</label>
              <input type="text" placeholder="Additional details..." value={symptoms.notes} onChange={e => setSymptoms({...symptoms, notes: e.target.value})} />
            </div>
            <button className="ph-log-btn" onClick={logSymptoms}>Log Symptoms</button>
          </div>
          {(data.symptoms || []).length > 0 && (
            <div className="ph-history">
              <h3>Symptom History</h3>
              {[...(data.symptoms||[])].reverse().slice(0,7).map((e,i) => (
                <div key={i} className="ph-history-item">
                  <span className="ph-hist-date">{fmtDate(e.date)}</span>
                  <span className="ph-hist-val">{e.selected.join(", ")}</span>
                  <span className="ph-hist-meta">{["Mild","Moderate","Severe"][e.severity-1]}</span>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}