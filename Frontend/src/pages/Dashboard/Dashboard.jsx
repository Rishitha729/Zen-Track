import { useState } from "react";
import Sidebar        from "./Sidebar";
import Header         from "./Header";
import MainCards      from "./Maincard";
import MentalHealth   from "./MentalHealth";
import PhysicalHealth from "./PhysicalHealth";
import ChatSupport    from "./ChatSupport";
import Journal        from "./Journel";
import "./Dashboard.css";

export default function Dashboard({ user, onLogout }) {
  const [activeNav, setActiveNav] = useState("dashboard");

  return (
    <div className="dashboard">
      <Sidebar
        activeNav={activeNav}
        setActiveNav={setActiveNav}
        userMood={user?.mood}
      />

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

          {activeNav === "mental" && (
            <MentalHealth user={user} />
          )}

          {activeNav === "physical" && (
            <PhysicalHealth user={user} />
          )}

          {activeNav === "support" && (
            <ChatSupport user={user} />
          )}

          {activeNav === "journal" && (
            <Journal user={user} />
          )}

          {activeNav === "settings" && (
            <div className="dashboard__placeholder">
              <span className="dashboard__placeholder-icon">⚙️</span>
              <h2 className="dashboard__placeholder-title">Settings</h2>
              <p className="dashboard__placeholder-sub">Coming soon!</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}