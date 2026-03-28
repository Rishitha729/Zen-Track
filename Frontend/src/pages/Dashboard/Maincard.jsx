import "./Dashboard.css";

export default function MainCards({ user, setActiveNav }) {
  const cards = [
    {
      id:     "mental",
      icon:   "🧠",
      title:  "Mental Health",
      desc:   "Track and improve your mood",
      btn:    "Check Mood",
      bg:     "#e8f5e9",
      border: "#c8e6c9",
    },
    {
      id:     "physical",
      icon:   "💪",
      title:  "Physical Health",
      desc:   "Monitor your sleep, exercise and diet",
      btn:    "Track Health",
      bg:     "#e3f2fd",
      border: "#bbdefb",
    },
    {
      id:     "support",
      icon:   "💬",
      title:  "Chat Support",
      desc:   "Confidential help and emergency support",
      btn:    "Get Support",
      bg:     "#f3e5f5",
      border: "#e1bee7",
    },
  ];

  const tools = [
    {
      icon:  "📋",
      title: "Test Results",
      desc:  "View your latest health assessment results",
    },
    {
      icon:  "🧘",
      title: "Guided Meditation",
      desc:  "Listen to relaxing and calming meditations",
    },
    {
      icon:  "📔",
      title: "Mood Journal",
      desc:  "Write down your thoughts and feelings",
    },
    {
      icon:  "💡",
      title: "Daily Wellness Tip",
      desc:  "Take a moment to breathe deeply and relax.",
      link:  true,
    },
  ];

  return (
    <div className="maincards">
      {/* Welcome banner */}
      <div className="maincards__welcome">
        <div className="maincards__welcome-text">
          <h1 className="maincards__welcome-title">
            Welcome back, {user?.name || "User"}! 👋
          </h1>
          <p className="maincards__welcome-sub">
            {user?.mood
              ? `You're feeling ${user.mood} today. Let's make it a great day.`
              : "Here's your wellness overview for today."}
          </p>
        </div>
        {user?.mood && (
          <div className="maincards__mood-badge">
            <span className="maincards__mood-badge-label">Today's Mood</span>
            <span className="maincards__mood-badge-value">{user.mood}</span>
          </div>
        )}
      </div>

      {/* Grid — cards + tools */}
      <div className="maincards__grid">
        {/* 3 main cards */}
        <div className="maincards__cards">
          {cards.map((card) => (
            <div
              key={card.id}
              className="maincards__card"
              style={{ background: card.bg, borderColor: card.border }}
            >
              <span className="maincards__card-icon">{card.icon}</span>
              <h3 className="maincards__card-title">{card.title}</h3>
              <p className="maincards__card-desc">{card.desc}</p>
              <button
                className="maincards__card-btn"
                onClick={() => setActiveNav(card.id)}
              >
                {card.btn}
              </button>
            </div>
          ))}
        </div>

        {/* Right tools panel */}
        <div className="maincards__tools">
          <h3 className="maincards__tools-title">Tools & Resources</h3>
          <div className="maincards__tools-list">
            {tools.map((tool) => (
              <div key={tool.title} className="maincards__tool-item">
                <span className="maincards__tool-icon">{tool.icon}</span>
                <div className="maincards__tool-body">
                  <div className="maincards__tool-name">{tool.title}</div>
                  <div className="maincards__tool-desc">{tool.desc}</div>
                  {tool.link && (
                    <button className="maincards__tool-link">Learn More &gt;</button>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
