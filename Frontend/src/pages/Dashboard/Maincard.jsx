import "./Dashboard.css";

export default function MainCards({ user, setActiveNav }) {
  const cards = [
    { id: "mental",   icon: "🧠", title: "Mental Health",  desc: "Track and improve your mood",             btn: "Check Mood",   bg: "#e8f5e9", border: "#c8e6c9" },
    { id: "physical", icon: "💪", title: "Physical Health", desc: "Monitor your sleep, exercise and diet",  btn: "Track Health", bg: "#e3f2fd", border: "#bbdefb" },
    { id: "support",  icon: "💬", title: "Chat Support",    desc: "Confidential help and emergency support", btn: "Get Support",  bg: "#f3e5f5", border: "#e1bee7" },
  ];

  return (
    <div className="maincards">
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

      <div className="maincards__cards">
        {cards.map((card) => (
          <div key={card.id} className="maincards__card"
            style={{ background: card.bg, borderColor: card.border }}>
            <span className="maincards__card-icon">{card.icon}</span>
            <h3 className="maincards__card-title">{card.title}</h3>
            <p className="maincards__card-desc">{card.desc}</p>
            <button className="maincards__card-btn" onClick={() => setActiveNav(card.id)}>
              {card.btn}
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}