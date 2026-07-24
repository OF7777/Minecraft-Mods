'use client';

import { useState, useRef, useEffect } from 'react';

export default function HeroSection() {
  const [messages, setMessages] = useState([
    {
      role: 'assistant',
      content:
        "Hi! I'm your AI mod assistant. Tell me what kind of mods you're looking for and I'll help you find them. For example: \"I need mods that add new biomes for Fabric 1.20\" or \"What are the best performance mods?\"",
    },
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const messagesEndRef = useRef(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const sendMessage = async () => {
    if (!input.trim() || loading) return;

    const userMessage = input.trim();
    setInput('');
    setLoading(true);

    const newMessages = [...messages, { role: 'user', content: userMessage }];
    setMessages(newMessages);

    try {
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          messages: newMessages.map((m) => ({ role: m.role, content: m.content })),
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Failed to get response');
      }

      setMessages([...newMessages, { role: 'assistant', content: data.response }]);
    } catch (error) {
      setMessages([
        ...newMessages,
        { role: 'assistant', content: `Sorry, I encountered an error: ${error.message}` },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  };

  return (
    <section className="ai-hero">
      <div className="hero-bg-shapes">
        <svg className="hero-wave" viewBox="0 0 1440 320" preserveAspectRatio="none">
          <path
            fill="rgba(138,43,226,0.15)"
            d="M0,224L48,213.3C96,203,192,181,288,181.3C384,181,480,203,576,218.7C672,235,768,245,864,234.7C960,224,1056,192,1152,181.3C1248,171,1344,181,1392,186.7L1440,192L1440,320L1392,320C1344,320,1248,320,1152,320C1056,320,960,320,864,320C768,320,672,320,576,320C480,320,384,320,288,320C192,320,96,320,48,320L0,320Z"
          />
          <path
            fill="rgba(255,105,180,0.1)"
            d="M0,288L48,272C96,256,192,224,288,213.3C384,203,480,213,576,229.3C672,245,768,267,864,261.3C960,256,1056,224,1152,213.3C1248,203,1344,213,1392,218.7L1440,224L1440,320L1392,320C1344,320,1248,320,1152,320C1056,320,960,320,864,320C768,320,672,320,576,320C480,320,384,320,288,320C192,320,96,320,48,320L0,320Z"
          />
        </svg>
        <div className="hero-stars">
          <span className="star" style={{ top: '10%', left: '20%' }} />
          <span className="star" style={{ top: '25%', left: '50%' }} />
          <span className="star" style={{ top: '15%', left: '70%' }} />
          <span className="star" style={{ top: '35%', left: '85%' }} />
          <span className="star" style={{ top: '8%', left: '40%' }} />
          <span className="star" style={{ top: '45%', left: '30%' }} />
          <span className="star" style={{ top: '20%', left: '90%' }} />
          <span className="star shooting" style={{ top: '12%', left: '60%' }} />
          <span className="star shooting" style={{ top: '30%', left: '75%' }} />
        </div>
        <div className="hero-planet planet-1" />
        <div className="hero-planet planet-2" />
      </div>

      <div className="ai-hero-content">
        <div className="hero-text">
          <h2 className="ai-hero-title">
            Find Your
            <br />
            <span className="title-accent">Perfect Mods</span>
          </h2>
          <p className="ai-hero-subtitle">
            Let our AI assistant discover the best Minecraft mods tailored to your playstyle. Just describe what you
            want and we'll find it.
          </p>

          <div className="chat-messages">
            {messages.map((msg, i) => (
              <div key={i} className={`message ${msg.role}`}>
                <div className="message-content">{msg.content}</div>
              </div>
            ))}
            {loading && (
              <div className="message assistant">
                <div className="message-content">
                  <div className="typing-indicator">
                    <span />
                    <span />
                    <span />
                  </div>
                </div>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          <div className="chat-input-area">
            <textarea
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="Ask me about mods..."
              rows={2}
              disabled={loading}
            />
            <button className="btn-primary" onClick={sendMessage} disabled={loading || !input.trim()}>
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <line x1="22" y1="2" x2="11" y2="13" />
                <polygon points="22 2 15 22 11 13 2 9 22 2" />
              </svg>
            </button>
          </div>
        </div>

        <div className="hero-illustration">
          <svg className="rocket-svg" viewBox="0 0 400 400" fill="none" xmlns="http://www.w3.org/2000/svg">
            <g transform="rotate(-30 200 200)">
              <ellipse cx="200" cy="340" rx="30" ry="12" fill="rgba(0,212,170,0.3)" />
              <path
                d="M160 280 C160 280 170 310 185 330 C190 337 195 340 200 340 C205 340 210 337 215 330 C230 310 240 280 240 280"
                fill="url(#flameGrad)"
                opacity="0.9"
              />
              <path
                d="M170 280 C170 280 178 305 190 320 C195 327 198 330 200 330 C202 330 205 327 210 320 C222 305 230 280 230 280"
                fill="url(#flameGrad2)"
                opacity="0.7"
              />
              <path d="M150 200 L130 310 L170 290 L170 200 Z" fill="#6366f1" opacity="0.8" />
              <path d="M250 200 L270 310 L230 290 L230 200 Z" fill="#6366f1" opacity="0.8" />
              <path d="M170 200 C170 120 185 60 200 40 C215 60 230 120 230 200 Z" fill="url(#rocketBody)" />
              <path d="M170 200 C170 120 185 60 200 40 C200 40 200 120 200 200 Z" fill="url(#rocketShine)" opacity="0.5" />
              <ellipse cx="200" cy="150" rx="22" ry="22" fill="#1e1b4b" stroke="#818cf8" strokeWidth="3" />
              <ellipse cx="200" cy="150" rx="14" ry="14" fill="#4f46e5" />
              <ellipse cx="200" cy="150" rx="8" ry="8" fill="#a5b4fc" />
              <ellipse cx="200" cy="220" rx="16" ry="16" fill="#1e1b4b" stroke="#818cf8" strokeWidth="2.5" />
              <ellipse cx="200" cy="220" rx="10" ry="10" fill="#4f46e5" />
              <ellipse cx="200" cy="220" rx="5" ry="5" fill="#a5b4fc" />
              <path d="M170 200 L170 210 L230 210 L230 200" fill="#818cf8" />
              <path d="M175 190 L225 190 L225 195 L175 195 Z" fill="#a5b4fc" opacity="0.6" />
            </g>
            <defs>
              <linearGradient id="rocketBody" x1="170" y1="40" x2="230" y2="200" gradientUnits="userSpaceOnUse">
                <stop stopColor="#e0e7ff" />
                <stop offset="0.5" stopColor="#c7d2fe" />
                <stop offset="1" stopColor="#a5b4fc" />
              </linearGradient>
              <linearGradient id="rocketShine" x1="170" y1="40" x2="200" y2="200" gradientUnits="userSpaceOnUse">
                <stop stopColor="white" stopOpacity="0.6" />
                <stop offset="1" stopColor="white" stopOpacity="0" />
              </linearGradient>
              <linearGradient id="flameGrad" x1="200" y1="280" x2="200" y2="340" gradientUnits="userSpaceOnUse">
                <stop stopColor="#f97316" />
                <stop offset="0.5" stopColor="#ef4444" />
                <stop offset="1" stopColor="#eab308" stopOpacity="0.3" />
              </linearGradient>
              <linearGradient id="flameGrad2" x1="200" y1="280" x2="200" y2="330" gradientUnits="userSpaceOnUse">
                <stop stopColor="#fbbf24" />
                <stop offset="1" stopColor="#f97316" stopOpacity="0.3" />
              </linearGradient>
            </defs>
          </svg>
        </div>
      </div>

      <div className="scroll-indicator">
        <span>Scroll down to browse all mods</span>
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <polyline points="6 9 12 15 18 9" />
        </svg>
      </div>
    </section>
  );
}
