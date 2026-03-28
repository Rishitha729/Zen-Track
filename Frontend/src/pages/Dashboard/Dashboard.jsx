import { useState } from "react";
import Sidebar   from "./Sidebar";
import Header    from "./Header";
import MainCards from "./Maincard";  
import "./Dashboard.css";

export default function Dashboard({ user, onLogout }) {
  const [activeNav, setActiveNav] = useState("dashboard");

  return (
    <div className="dashboard">
      {/* Left sidebar */}
      <Sidebar
        activeNav={activeNav}
        setActiveNav={setActiveNav}
        userMood={user?.mood}
      />

      {/* Right — header + content */}
      <div className="dashboard__main">
        <Header
          activeNav={activeNav}
          user={user}
          onLogout={onLogout}
        />

        <div className="dashboard__content">
          {activeNav === "dashboard" && (
            <MainCards user={user} setActiveNav={setActiveNav} />
          )}

          {activeNav !== "dashboard" && (
            <div className="dashboard__placeholder">
              <span className="dashboard__placeholder-icon">
                {activeNav === "mental"   && "🧠"}
                {activeNav === "physical" && "💪"}
                {activeNav === "journal"  && "📓"}
                {activeNav === "settings" && "⚙️"}
                {activeNav === "support"  && "🤝"}
              </span>
              <h2 className="dashboard__placeholder-title">
                {activeNav === "mental"   && "Mental Health"}
                {activeNav === "physical" && "Physical Health"}
                {activeNav === "journal"  && "Journal"}
                {activeNav === "settings" && "Settings"}
                {activeNav === "support"  && "Contact Support"}
              </h2>
              <p className="dashboard__placeholder-sub">Coming soon!</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
