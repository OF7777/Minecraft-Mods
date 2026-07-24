'use client';

import { useEffect, useState } from 'react';

const RECENT_KEY = 'modbrowser_recent';
const RECENT_LIMIT = 10;

export default function RecentlyViewed({ onModClick, refreshKey }) {
  const [recent, setRecent] = useState([]);

  useEffect(() => {
    loadRecent();
  }, [refreshKey]);

  const loadRecent = () => {
    try {
      const stored = JSON.parse(localStorage.getItem(RECENT_KEY)) || [];
      setRecent(stored);
    } catch {
      setRecent([]);
    }
  };

  const clearRecent = () => {
    localStorage.removeItem(RECENT_KEY);
    setRecent([]);
  };

  const refresh = () => {
    try {
      const stored = JSON.parse(localStorage.getItem(RECENT_KEY)) || [];
      setRecent(stored);
    } catch {
      setRecent([]);
    }
  };

  if (recent.length === 0) return null;

  return (
    <div className="recently-viewed">
      <div className="recently-viewed-header">
        <h3>
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <circle cx="12" cy="12" r="10" />
            <polyline points="12 6 12 12 16 14" />
          </svg>
          Recently Viewed
        </h3>
        <button className="btn-text" onClick={clearRecent}>
          Clear
        </button>
      </div>
      <div className="recently-viewed-list">
        {recent.map((mod) => (
          <div
            key={mod.id}
            className="recent-item"
            onClick={() => onModClick(mod)}
          >
            <img
              src={mod.icon_url || ''}
              alt={mod.title}
              onError={(e) => {
                e.target.src =
                  'data:image/svg+xml,<svg xmlns=%22http://www.w3.org/2000/svg%22 viewBox=%220 0 28 28%22><rect fill=%22%231e2746%22 width=%2228%22 height=%2228%22/><text x=%2214%22 y=%2218%22 text-anchor=%22middle%22 fill=%22%236b6b80%22 font-size=%2212%22>?</text></svg>';
              }}
            />
            <span className="recent-title">{mod.title}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

export function saveRecentMod(mod) {
  try {
    const stored = JSON.parse(localStorage.getItem(RECENT_KEY)) || [];
    const filtered = stored.filter((m) => m.id !== mod.id);
    filtered.unshift({
      id: mod.id,
      slug: mod.slug,
      title: mod.title,
      icon_url: mod.icon_url,
      viewedAt: Date.now(),
    });
    localStorage.setItem(RECENT_KEY, JSON.stringify(filtered.slice(0, RECENT_LIMIT)));
  } catch {
    // ignore
  }
}
