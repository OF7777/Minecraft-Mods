'use client';

import { useEffect } from 'react';

export default function ModDetailModal({ mod, versions, onClose, source }) {
  useEffect(() => {
    const handleEsc = (e) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', handleEsc);
    return () => document.removeEventListener('keydown', handleEsc);
  }, [onClose]);

  if (!mod) return null;

  const icon = mod.icon_url || '';
  const downloads = formatNumber(mod.downloads);
  const followers = formatNumber(mod.followers || mod.follows || 0);
  const published = mod.published ? new Date(mod.published).toLocaleDateString() : '';
  const updated = mod.updated ? timeAgo(new Date(mod.updated)) : '';
  const author = typeof mod.team === 'string' ? mod.team : typeof mod.author === 'string' ? mod.author : 'Unknown';
  const description = typeof mod.description === 'string' ? mod.description : '';
  const body = typeof mod.body === 'string' ? mod.body : '';
  const license = typeof mod.license === 'string' ? mod.license : '';

  const categories = (mod.categories || []).map((c) => (
    <span key={c} className="tag">
      {formatCategoryName(c)}
    </span>
  ));

  const versionsList = (versions || []).slice(0, 20).map((v) => {
    const files = v.files || [];
    const mainFile = files.find((f) => f.primary) || files[0];
    const downloadUrl = mainFile?.url || '';
    const gameVersions = (v.game_versions || []).join(', ');
    const loaders = (v.loaders || []).map((l) => formatLoaderName(l)).join(', ');
    const fileSize = mainFile ? formatFileSize(mainFile.size) : '';

    return (
      <div key={v.id} className="version-item">
        <div className="version-info">
          <div className="version-name">{v.name || v.version_number}</div>
          <div className="version-meta">
            <span>{gameVersions}</span>
            <span>{loaders}</span>
            <span>{fileSize}</span>
          </div>
        </div>
        {downloadUrl && (
          <a href={downloadUrl} className="version-download" target="_blank" rel="noopener">
            Download
          </a>
        )}
      </div>
    );
  });

  const links = mod.links || {};
  const websiteUrl = links.website ? (
    <a href={links.website} className="secondary-link" target="_blank" rel="noopener">
      Website
    </a>
  ) : null;
  const sourceUrl = links.source || mod.source_url ? (
    <a href={links.source || mod.source_url} className="secondary-link" target="_blank" rel="noopener">
      Source Code
    </a>
  ) : null;
  const wikiUrl = links.wiki || mod.wiki_url ? (
    <a href={links.wiki || mod.wiki_url} className="secondary-link" target="_blank" rel="noopener">
      Wiki
    </a>
  ) : null;
  const discordUrl = links.discord || mod.discord_url ? (
    <a href={links.discord || mod.discord_url} className="secondary-link" target="_blank" rel="noopener">
      Discord
    </a>
  ) : null;
  const issuesUrl = links.issues || mod.issues_url ? (
    <a href={links.issues || mod.issues_url} className="secondary-link" target="_blank" rel="noopener">
      Issues
    </a>
  ) : null;

  const platformLink =
    source === 'modrinth' ? (
      <a href={`https://modrinth.com/mod/${mod.slug}`} target="_blank" rel="noopener">
        View on Modrinth
      </a>
    ) : (
      <a href={links.website || `https://www.curseforge.com/minecraft/mc-mods/${mod.slug}`} target="_blank" rel="noopener">
        View on CurseForge
      </a>
    );

  return (
    <div className="modal-overlay" onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div className="mod-detail-modal">
        <button className="btn-icon modal-close" onClick={onClose}>
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <line x1="18" y1="6" x2="6" y2="18" />
            <line x1="6" y1="6" x2="18" y2="18" />
          </svg>
        </button>

        <div className="modal-header">
          <img
            className="mod-icon"
            src={icon}
            alt={mod.title}
            onError={(e) => {
              e.target.src =
                'data:image/svg+xml,<svg xmlns=%22http://www.w3.org/2000/svg%22 viewBox=%220 0 96 96%22><rect fill=%22%231e2746%22 width=%2296%22 height=%2296%22/><text x=%2248%22 y=%2256%22 text-anchor=%22middle%22 fill=%22%236b6b80%22 font-size=%2230%22>?</text></svg>';
            }}
          />
          <div className="mod-title-section">
            <h2>{mod.title}</h2>
            <div className="mod-author">by {author}</div>
            <div className="mod-stats">
              <span>
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                  <polyline points="7 10 12 15 17 10" />
                  <line x1="12" y1="15" x2="12" y2="3" />
                </svg>
                {downloads} downloads
              </span>
              <span>
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" />
                </svg>
                {followers} followers
              </span>
              <span>Published {published}</span>
              <span>Updated {updated}</span>
            </div>
          </div>
        </div>

        <div className="modal-description">{description}</div>

        {body && (
          <div className="modal-section">
            <h3>About</h3>
            <div className="modal-description">{body}</div>
          </div>
        )}

        <div className="modal-section">
          <h3>Links</h3>
          <div className="modal-links">
            {platformLink}
            {websiteUrl}
            {sourceUrl}
            {wikiUrl}
            {discordUrl}
            {issuesUrl}
          </div>
        </div>

        <div className="modal-section">
          <h3>Categories</h3>
          <div className="modal-tags">{categories.length > 0 ? categories : <span className="text-muted">None</span>}</div>
        </div>

        {license && (
          <div className="modal-section">
            <h3>License</h3>
            <p className="text-secondary">{license}</p>
          </div>
        )}

        <div className="modal-section">
          <h3>Versions</h3>
          <div className="versions-list">
            {versionsList.length > 0 ? versionsList : <p className="text-muted">No versions available</p>}
          </div>
        </div>
      </div>
    </div>
  );
}

function formatNumber(num) {
  if (num >= 1000000) return (num / 1000000).toFixed(1) + 'M';
  if (num >= 1000) return (num / 1000).toFixed(1) + 'K';
  return num?.toString() || '0';
}

function formatCategoryName(name) {
  return name
    .split('-')
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join(' ');
}

function formatLoaderName(name) {
  return name.charAt(0).toUpperCase() + name.slice(1);
}

function formatFileSize(bytes) {
  if (bytes >= 1048576) return (bytes / 1048576).toFixed(1) + ' MB';
  if (bytes >= 1024) return (bytes / 1024).toFixed(1) + ' KB';
  return bytes + ' B';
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
