import React, { useState, useRef, useEffect, useContext } from "react";
import { sendChatMessage, getChatSessions, getSessionHistory } from "../services/chatService";
import { AuthContext } from "../context/AuthContext";
import { motion, AnimatePresence } from "framer-motion";
import toast from "react-hot-toast";
import "../styles/chat.css";

const QUICK_REPLIES = [
  "🏰 Explore monuments in Delhi",
  "🗺️ Plan a trip to Rajasthan",
  "🕌 Best time to visit Taj Mahal",
  "🎟️ Book tickets for Red Fort",
  "🏖️ Top beaches in Goa",
  "🛕 Famous temples in South India",
];

const TypingIndicator = () => (
  <div className="chat-bubble chat-bubble--bot">
    <div className="chat-avatar">🏛️</div>
    <div className="typing-indicator">
      <span></span><span></span><span></span>
    </div>
  </div>
);

const ChatMessage = ({ msg }) => {
  const isBot = msg.role === "assistant";
  return (
    <motion.div
      className={`chat-bubble ${isBot ? "chat-bubble--bot" : "chat-bubble--user"}`}
      initial={{ opacity: 0, y: 16, scale: 0.95 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ duration: 0.25, ease: "easeOut" }}
    >
      {isBot && <div className="chat-avatar">🏛️</div>}
      <div className="chat-bubble__content">
        <p>{msg.content}</p>
        <span className="chat-bubble__time">
          {new Date(msg.timestamp || Date.now()).toLocaleTimeString("en-IN", {
            hour: "2-digit",
            minute: "2-digit",
          })}
        </span>
      </div>
    </motion.div>
  );
};

const Chat = () => {
  const { user } = useContext(AuthContext);
  const [messages, setMessages] = useState([
    {
      role: "assistant",
      content:
        "Namaste! 🙏 I'm **Samyati**, your AI guide to India's incredible heritage and travel destinations.\n\nAsk me anything — discover monuments, plan trips, or book tickets to forts, temples, and museums across India!",
      timestamp: new Date(),
    },
  ]);
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [sessionId, setSessionId] = useState(null);
  const [sessions, setSessions] = useState([]);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const messagesEndRef = useRef(null);
  const inputRef = useRef(null);

  // Scroll to bottom on new messages
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isLoading]);

  // Load user sessions if logged in
  useEffect(() => {
    if (user) {
      getChatSessions()
        .then(setSessions)
        .catch(() => {});
    }
  }, [user]);

  const handleSend = async (text = input.trim()) => {
    if (!text || isLoading) return;

    const userMsg = { role: "user", content: text, timestamp: new Date() };
    setMessages((prev) => [...prev, userMsg]);
    setInput("");
    setIsLoading(true);

    try {
      const result = await sendChatMessage(text, sessionId);
      setSessionId(result.sessionId);
      setMessages((prev) => [
        ...prev,
        { role: "assistant", content: result.message, timestamp: new Date() },
      ]);
    } catch (err) {
      toast.error("Could not reach Samyati AI. Please try again.");
      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          content: "I apologize, I'm having trouble connecting. Please try again in a moment.",
          timestamp: new Date(),
        },
      ]);
    } finally {
      setIsLoading(false);
      inputRef.current?.focus();
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const loadSession = async (sid) => {
    try {
      const session = await getSessionHistory(sid);
      setSessionId(sid);
      setMessages(session.messages);
      setSidebarOpen(false);
    } catch {
      toast.error("Could not load session.");
    }
  };

  const startNewChat = () => {
    setSessionId(null);
    setMessages([
      {
        role: "assistant",
        content: "Namaste! 🙏 Starting a fresh conversation. How can I help you explore India today?",
        timestamp: new Date(),
      },
    ]);
    setSidebarOpen(false);
  };

  return (
    <div className="chat-page">
      {/* Sidebar */}
      <AnimatePresence>
        {sidebarOpen && (
          <motion.div
            className="chat-sidebar"
            initial={{ x: -300, opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            exit={{ x: -300, opacity: 0 }}
            transition={{ type: "spring", damping: 25, stiffness: 200 }}
          >
            <div className="chat-sidebar__header">
              <h3>💬 Chat History</h3>
              <button onClick={() => setSidebarOpen(false)} className="btn-icon">✕</button>
            </div>
            <button onClick={startNewChat} className="btn-new-chat">
              + New Chat
            </button>
            <div className="chat-sidebar__sessions">
              {!user && (
                <p className="sidebar-hint">Log in to save your conversations</p>
              )}
              {sessions.map((s) => (
                <div
                  key={s.sessionId}
                  className={`session-item ${s.sessionId === sessionId ? "active" : ""}`}
                  onClick={() => loadSession(s.sessionId)}
                >
                  <span className="session-item__title">{s.title}</span>
                  <span className="session-item__date">
                    {new Date(s.lastActivity).toLocaleDateString("en-IN")}
                  </span>
                </div>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Main chat area */}
      <div className="chat-main">
        {/* Header */}
        <div className="chat-header">
          <button className="btn-icon" onClick={() => setSidebarOpen(!sidebarOpen)}>
            ☰
          </button>
          <div className="chat-header__info">
            <div className="chat-avatar chat-avatar--header">🏛️</div>
            <div>
              <h2>Samyati AI</h2>
              <span className="status-dot"></span>
              <small>Your Indian Heritage Guide</small>
            </div>
          </div>
        </div>

        {/* Messages */}
        <div className="chat-messages">
          <AnimatePresence>
            {messages.map((msg, i) => (
              <ChatMessage key={i} msg={msg} />
            ))}
          </AnimatePresence>
          {isLoading && <TypingIndicator />}
          <div ref={messagesEndRef} />
        </div>

        {/* Quick replies */}
        {messages.length <= 2 && (
          <div className="quick-replies">
            {QUICK_REPLIES.map((r) => (
              <button
                key={r}
                className="quick-reply-chip"
                onClick={() => handleSend(r)}
              >
                {r}
              </button>
            ))}
          </div>
        )}

        {/* Input */}
        <div className="chat-input-area">
          <div className="chat-input-wrapper">
            <textarea
              ref={inputRef}
              className="chat-input"
              placeholder="Ask about monuments, plan a trip, or book tickets..."
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={handleKeyDown}
              rows={1}
              disabled={isLoading}
            />
            <button
              className={`chat-send-btn ${isLoading ? "loading" : ""}`}
              onClick={() => handleSend()}
              disabled={!input.trim() || isLoading}
            >
              {isLoading ? "⏳" : "➤"}
            </button>
          </div>
          <p className="chat-hint">
            Press <kbd>Enter</kbd> to send · <kbd>Shift+Enter</kbd> for new line
          </p>
        </div>
      </div>
    </div>
  );
};

export default Chat;
