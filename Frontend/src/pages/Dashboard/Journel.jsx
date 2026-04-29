import { useState } from "react";
import "./Journel.css";

const today = () => new Date().toISOString().split("T")[0];
const fmtDate = (d) => new Date(d).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });

const MOODS = ["😊 Happy", "😔 Sad", "😤 Angry", "😰 Anxious", "😌 Calm", "🥳 Excited", "😴 Tired", "🤔 Confused"];
const CATEGORIES = ["💭 Thoughts", "✨ Manifestation", "🙏 Gratitude", "🎯 Goals", "💡 Ideas", "📝 General"];

export default function Journal({ user }) {
  const storageKey = `journal_${user?._id || user?.id || "guest"}`;

  const [entries, setEntries] = useState(() => {
    try { return JSON.parse(localStorage.getItem(storageKey) || "[]"); }
    catch { return []; }
  });

  const [form, setForm] = useState({
    date: today(), title: "", content: "", mood: "", category: "📝 General", manifestation: ""
  });

  const [search, setSearch] = useState("");
  const [filterCat, setFilterCat] = useState("All");
  const [view, setView] = useState("list");
  const [editId, setEditId] = useState(null);

  const saveEntries = (updated) => {
    setEntries(updated);
    localStorage.setItem(storageKey, JSON.stringify(updated));
  };

  const handleSave = () => {
    if (!form.title || !form.content) return;
    if (editId !== null) {
      saveEntries(entries.map(e => e.id === editId ? { ...form, id: editId } : e));
      setEditId(null);
    } else {
      saveEntries([{ ...form, id: Date.now() }, ...entries]);
    }
    setForm({ date: today(), title: "", content: "", mood: "", category: "📝 General", manifestation: "" });
    setView("list");
  };

  const handleEdit = (entry) => {
    setForm(entry);
    setEditId(entry.id);
    setView("write");
  };

  const handleDelete = (id) => saveEntries(entries.filter(e => e.id !== id));

  const filtered = entries.filter(e => {
    const matchSearch = e.title.toLowerCase().includes(search.toLowerCase()) ||
                        e.content.toLowerCase().includes(search.toLowerCase());
    const matchCat = filterCat === "All" || e.category === filterCat;
    return matchSearch && matchCat;
  });

  return (
    <div className="journal-wrap">

      <div className="journal-header">
        <h2 className="journal-title">📔 My Journal</h2>
        <button className="journal-new-btn" onClick={() => {
          setEditId(null);
          setForm({ date: today(), title: "", content: "", mood: "", category: "📝 General", manifestation: "" });
          setView("write");
        }}>+ New Entry</button>
      </div>

      {/* ── WRITE VIEW ── */}
      {view === "write" && (
        <div className="journal-form-card">
          <h3>{editId ? "Edit Entry" : "New Entry"}</h3>

          <div className="journal-form-row">
            <label>Date</label>
            <input type="date" value={form.date} onChange={e => setForm({ ...form, date: e.target.value })} />
          </div>

          <div className="journal-form-row">
            <label>Title</label>
            <input type="text" placeholder="What's on your mind?" value={form.title}
              onChange={e => setForm({ ...form, title: e.target.value })} />
          </div>

          <div className="journal-form-row">
            <label>Category</label>
            <div className="journal-cat-grid">
              {CATEGORIES.map(c => (
                <button key={c} className={`journal-cat-chip ${form.category === c ? "active" : ""}`}
                  onClick={() => setForm({ ...form, category: c })}>{c}</button>
              ))}
            </div>
          </div>

          <div className="journal-form-row">
            <label>Mood</label>
            <div className="journal-mood-grid">
              {MOODS.map(m => (
                <button key={m} className={`journal-mood-chip ${form.mood === m ? "active" : ""}`}
                  onClick={() => setForm({ ...form, mood: m })}>{m}</button>
              ))}
            </div>
          </div>

          <div className="journal-form-row">
            <label>Your Thoughts</label>
            <textarea rows={5} placeholder="Write freely..." value={form.content}
              onChange={e => setForm({ ...form, content: e.target.value })} />
          </div>

          <div className="journal-manifest-box">
            <label>✨ Manifestation / Affirmation</label>
            <textarea rows={3} placeholder="I am... I have... I attract... (write in present tense)"
              value={form.manifestation} onChange={e => setForm({ ...form, manifestation: e.target.value })} />
          </div>

          <div className="journal-form-actions">
            <button className="journal-cancel-btn" onClick={() => setView("list")}>Cancel</button>
            <button className="journal-save-btn" onClick={handleSave}>
              {editId ? "Update Entry" : "Save Entry"}
            </button>
          </div>
        </div>
      )}

      {/* ── LIST VIEW ── */}
      {view === "list" && (
        <>
          <div className="journal-filters">
            <input className="journal-search" type="text" placeholder="🔍 Search entries..."
              value={search} onChange={e => setSearch(e.target.value)} />
            <div className="journal-filter-cats">
              {["All", ...CATEGORIES].map(c => (
                <button key={c} className={`journal-filter-chip ${filterCat === c ? "active" : ""}`}
                  onClick={() => setFilterCat(c)}>{c}</button>
              ))}
            </div>
          </div>

          {filtered.length === 0 ? (
            <div className="journal-empty">
              <span>📔</span>
              <p>No entries yet. Start writing!</p>
            </div>
          ) : (
            <div className="journal-entries">
              {filtered.map(entry => (
                <div key={entry.id} className="journal-entry-card">
                  <div className="journal-entry-header">
                    <div>
                      <span className="journal-entry-cat">{entry.category}</span>
                      <h3 className="journal-entry-title">{entry.title}</h3>
                      <span className="journal-entry-date">
                        {fmtDate(entry.date)} {entry.mood && `· ${entry.mood}`}
                      </span>
                    </div>
                    <div className="journal-entry-actions">
                      <button onClick={() => handleEdit(entry)}>✏️</button>
                      <button onClick={() => handleDelete(entry.id)}>🗑️</button>
                    </div>
                  </div>
                  <p className="journal-entry-content">{entry.content}</p>
                  {entry.manifestation && (
                    <div className="journal-entry-manifest">
                      <span>✨</span> {entry.manifestation}
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </>
      )}
    </div>
  );
}