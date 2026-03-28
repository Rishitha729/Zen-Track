import { useState } from "react";
import "./Dashboard.css";

export default function Header({ activeNav, user, onLogout }) {
  const [showProfile, setShowProfile] = useState(false);

  const pageTitles = {
    dashboard: "Dashboard",
    mental:    "Mental Health",
    physical:  "Physical Health",
    journal:   "Journal",
    settings:  "Settings",
    support:   "Contact Support",
  };

  return (
    <header className="header">
      {/* Left — page title */}
      <div className="header__left">
        <h2 className="header__title">{pageTitles[activeNav] || "Dashboard"}</h2>
      </div>

      {/* Right — profile + logout */}
      <div className="header__right">
        {/* Profile pill */}
        <div className="header__profile-wrap">
          <button
            className="header__profile-btn"
            onClick={() => setShowProfile(!showProfile)}
          >
            <div className="header__avatar">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
                <circle cx="12" cy="8" r="4" />
                <path d="M4 20c0-4 3.6-7 8-7s8 3 8 7" />
              </svg>
            </div>
            <span className="header__profile-name">{user?.name || "User"}</span>
            <span className="header__chevron">▾</span>
          </button>

          {/* Dropdown */}
          {showProfile && (
            <div className="header__dropdown">
              <div className="header__dropdown-info">
                <div className="header__dropdown-avatar">
                  {(user?.name || "U").charAt(0).toUpperCase()}
                </div>
                <div className="header__dropdown-details">
                  <div className="header__dropdown-name">{user?.name || "User"}</div>
                  {user?.email && (
                    <div className="header__dropdown-email">{user.email}</div>
                  )}
                  {user?.mood && (
                    <div className="header__dropdown-mood">
                      Feeling: {user.mood}
                    </div>
                  )}
                </div>
              </div>

              <div className="header__dropdown-divider" />
              <button className="header__dropdown-item">👤 Profile</button>
              <button className="header__dropdown-item">⚙️ Settings</button>
              <div className="header__dropdown-divider" />
              <button
                className="header__dropdown-item header__dropdown-item--danger"
                onClick={onLogout}
              >
                🚪 Logout
              </button>
            </div>
          )}
        </div>

        {/* Logout button */}
        <button className="header__logout-btn" onClick={onLogout}>
          Logout
        </button>
      </div>
    </header>
  );
}
