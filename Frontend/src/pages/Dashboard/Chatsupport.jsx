import { useState, useEffect, useRef } from "react";
import "./ChatSupport.css";

const CHAT_API = "http://localhost:5000/api/ai/chat";

const quickStarters = [
  { label: "I'm feeling anxious lately 😰", text: "I'm feeling anxious lately" },
  { label: "I can't sleep well 💤",          text: "I can't sleep well"          },
  { label: "I feel overwhelmed with work 💼", text: "I feel overwhelmed with work" },
  { label: "I need someone to talk to 💬",   text: "I need someone to talk to"   },
  { label: "I'm feeling low and sad 😔",     text: "I'm feeling low and sad"     },
  { label: "How can I manage stress? 🕯️",   text: "How can I manage stress?"    },
];

export default function ContactSupport() {
  const [messages, setMessages] = useState([
    {
      role: "assistant",
      content:
        "Hey! I'm Zen 🌿 — your mental wellness companion. I'm here to listen, support, and help you feel better. What's on your mind today?",
      time: formatTime(new Date()),
    },
  ]);
  const [input, setInput]     = useState("");
  const [loading, setLoading] = useState(false);
  const bottomRef             = useRef(null);

  // Auto-scroll to latest message
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, loading]);

  function formatTime(date) {
    return date.toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit" });
  }

  async function sendMessage(text) {
    const trimmed = (text || input).trim();
    if (!trimmed || loading) return;

    const userMsg = { role: "user", content: trimmed, time: formatTime(new Date()) };
    const updated = [...messages, userMsg];
    setMessages(updated);
    setInput("");
    setLoading(true);

    // Build history for API (exclude time field)
    const history = updated.map(({ role, content }) => ({ role, content }));

    try {
      const res  = await fetch(CHAT_API, {
        method:  "POST",
        headers: { "Content-Type": "application/json" },
        body:    JSON.stringify({ messages: history }),
      });

      if (!res.ok) throw new Error(`Server error ${res.status}`);
      const data = await res.json();

      setMessages((prev) => [
        ...prev,
        { role: "assistant", content: data.reply, time: formatTime(new Date()) },
      ]);
    } catch (err) {
      setMessages((prev) => [
        ...prev,
        {
          role:    "assistant",
          content: "Sorry, I'm having trouble connecting right now. Please try again in a moment. 🙏",
          time:    formatTime(new Date()),
          error:   true,
        },
      ]);
    } finally {
      setLoading(false);
    }
  }

  function handleKey(e) {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  }

  function clearChat() {
    setMessages([
      {
        role: "assistant",
        content:
          "Hey! I'm Zen 🌿 — your mental wellness companion. I'm here to listen, support, and help you feel better. What's on your mind today?",
        time: formatTime(new Date()),
      },
    ]);
  }

  return (
    <div className="support">
      {/* Header */}
      <div className="support__header">
        <div className="support__avatar">🌿</div>
        <div className="support__header-info">
          <span className="support__name">Zen</span>
          <span className="support__status">
            <span className="support__dot" /> Mental Wellness Companion
          </span>
        </div>
        <button className="support__clear-btn" onClick={clearChat} title="Clear chat">
          🗑️
        </button>
      </div>

      {/* Crisis banner */}
      <div className="support__crisis-banner">
        🔔 This is a supportive space — not a replacement for professional help.
        If you're in crisis, please call{" "}
        <strong>
          <a href="tel:9152987821">iCall: 9152987821</a>
        </strong>
      </div>

      {/* Messages */}
      <div className="support__messages">
        {messages.map((msg, i) => (
          <div
            key={i}
            className={`support__bubble-wrap ${msg.role === "user" ? "support__bubble-wrap--user" : ""}`}
          >
            {msg.role === "assistant" && (
              <div className="support__bot-avatar">🌿</div>
            )}
            <div
              className={`support__bubble ${
                msg.role === "user" ? "support__bubble--user" : "support__bubble--bot"
              } ${msg.error ? "support__bubble--error" : ""}`}
            >
              <p className="support__bubble-text">{msg.content}</p>
              <span className="support__bubble-time">{msg.time}</span>
            </div>
          </div>
        ))}

        {/* Typing indicator */}
        {loading && (
          <div className="support__bubble-wrap">
            <div className="support__bot-avatar">🌿</div>
            <div className="support__bubble support__bubble--bot support__typing">
              <span /><span /><span />
            </div>
          </div>
        )}

        <div ref={bottomRef} />
      </div>

      {/* Quick starters — show only at the beginning */}
      {messages.length <= 1 && (
        <div className="support__quick">
          <p className="support__quick-label">Quick start:</p>
          <div className="support__quick-chips">
            {quickStarters.map((q) => (
              <button
                key={q.text}
                className="support__chip"
                onClick={() => sendMessage(q.text)}
                disabled={loading}
              >
                {q.label}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Input */}
      <div className="support__input-area">
        <textarea
          className="support__input"
          placeholder="Type how you're feeling…"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={handleKey}
          rows={1}
          disabled={loading}
        />
        <button
          className="support__send-btn"
          onClick={() => sendMessage()}
          disabled={loading || !input.trim()}
        >
          ▶
        </button>
      </div>
    </div>
  );
}
