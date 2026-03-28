import "./Dashboard.css";

export default function Sidebar({ activeNav, setActiveNav, userMood }) {
  const navItems = [
    { id: "dashboard", icon: "🏠", label: "Dashboard" },
    { id: "mental",    icon: "🧠", label: "Mental Health" },
    { id: "physical",  icon: "💪", label: "Physical Health" },
    { id: "journal",   icon: "📓", label: "Journal" },
    { id: "settings",  icon: "⚙️", label: "Settings" },
    { id: "support",   icon: "🤝", label: "Contact Support" },
  ];

  return (
    <aside className="sidebar">
      {/* Brand */}
      <div className="sidebar__brand">
        <span className="sidebar__brand-icon">🌿</span>
        <span className="sidebar__brand-name">ZenTrack</span>
      </div>

      {/* Nav */}
      <nav className="sidebar__nav">
        {navItems.map((item) => (
          <button
            key={item.id}
            className={`sidebar__nav-item ${activeNav === item.id ? "sidebar__nav-item--active" : ""}`}
            onClick={() => setActiveNav(item.id)}
          >
            <span className="sidebar__nav-icon">{item.icon}</span>
            <span className="sidebar__nav-label">{item.label}</span>
          </button>
        ))}
      </nav>

      {/* Mood badge */}
      {userMood && (
        <div className="sidebar__mood">
          <span className="sidebar__mood-label">Today's mood</span>
          <span className="sidebar__mood-value">{userMood}</span>
        </div>
      )}

      <div className="sidebar__footer" />
    </aside>
  );
}
