'use client';

export default function ModCard({ mod, onClick }) {
  const icon = mod.icon_url || '';
  const author = typeof mod.author === 'string' ? mod.author : 'Unknown';
  const downloads = formatNumber(mod.downloads);
  const follows = formatNumber(mod.follows);
  const updated = mod.date_modified ? timeAgo(new Date(mod.date_modified)) : '';
  const categories = (mod.categories || []).slice(0, 3);
  const versions = (mod.versions || []).slice(-2);

  return (
    <div className="mod-card" onClick={() => onClick(mod)}>
      <img
        className="mod-icon"
        src={icon}
        alt={mod.title}
        onError={(e) => {
          e.target.src =
            'data:image/svg+xml,<svg xmlns=%22http://www.w3.org/2000/svg%22 viewBox=%220 0 64 64%22><rect fill=%22%231e2746%22 width=%2264%22 height=%2264%22/><text x=%2232%22 y=%2238%22 text-anchor=%22middle%22 fill=%22%236b6b80%22 font-size=%2220%22>?</text></svg>';
        }}
      />
      <div className="mod-info">
        <div className="mod-title">{mod.title}</div>
        <div className="mod-author">by {author}</div>
        <div className="mod-desc">{typeof mod.description === 'string' ? mod.description : ''}</div>
        <div className="mod-stats">
          <span title="Downloads">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
              <polyline points="7 10 12 15 17 10" />
              <line x1="12" y1="15" x2="12" y2="3" />
            </svg>
            {downloads}
          </span>
          <span title="Follows">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" />
            </svg>
            {follows}
          </span>
          <span title="Updated">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <circle cx="12" cy="12" r="10" />
              <polyline points="12 6 12 12 16 14" />
            </svg>
            {updated}
          </span>
        </div>
        <div className="mod-tags">
          {categories.map((c) => (
            <span key={c} className="tag">
              {formatCategoryName(c)}
            </span>
          ))}
          {versions.map((v) => (
            <span key={v} className="tag version-tag">
              {v}
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}

function formatNumber(num) {
  if (num >= 1000000) return (num / 1000000).toFixed(1) + 'M';
  if (num >= 1000) return (num / 1000).toFixed(1) + 'K';
  return num.toString();
}

function formatCategoryName(name) {
  return name
    .split('-')
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join(' ');
}

function timeAgo(date) {
  const seconds = Math.floor((new Date() - date) / 1000);
  if (seconds < 60) return 'just now';
  if (seconds < 3600) return Math.floor(seconds / 60) + 'm ago';
  if (seconds < 86400) return Math.floor(seconds / 3600) + 'h ago';
  if (seconds < 2592000) return Math.floor(seconds / 86400) + 'd ago';
  if (seconds < 31536000) return Math.floor(seconds / 2592000) + 'mo ago';
  return Math.floor(seconds / 31536000) + 'y ago';
}
