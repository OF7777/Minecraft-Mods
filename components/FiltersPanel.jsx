'use client';

export default function FiltersPanel({
  versions,
  categories,
  loaders,
  selectedVersion,
  selectedLoaders,
  selectedCategory,
  sort,
  license,
  onVersionChange,
  onLoaderChange,
  onCategoryChange,
  onSortChange,
  onLicenseChange,
  onClear,
}) {
  const mainLoaders = ['fabric', 'forge', 'neoforge', 'quilt'];
  const filteredLoaders = loaders.filter((l) => mainLoaders.includes(l.name));

  const customCategories = [
    { name: 'pvp', label: 'PvP' },
    { name: 'pve', label: 'PvE' },
    { name: 'horror', label: 'Horror' },
    { name: 'minigames', label: 'Minigames' },
  ];

  return (
    <aside className="filters-panel">
      <div className="filter-section">
        <h3>Game Version</h3>
        <select value={selectedVersion} onChange={(e) => onVersionChange(e.target.value)}>
          <option value="">All Versions</option>
          {versions.map((v) => (
            <option key={v.version} value={v.version}>
              {v.version}
            </option>
          ))}
        </select>
      </div>

      <div className="filter-section">
        <h3>Mod Loader</h3>
        <div className="checkbox-group">
          {filteredLoaders.map((l) => (
            <div key={l.name} className="checkbox-item">
              <input
                type="checkbox"
                id={`loader-${l.name}`}
                value={l.name}
                checked={selectedLoaders.includes(l.name)}
                onChange={(e) => onLoaderChange(e.target.value, e.target.checked)}
              />
              <label htmlFor={`loader-${l.name}`}>{formatLoaderName(l.name)}</label>
            </div>
          ))}
        </div>
      </div>

      <div className="filter-section">
        <h3>Category</h3>
        <select value={selectedCategory} onChange={(e) => onCategoryChange(e.target.value)}>
          <option value="">All Categories</option>
          {customCategories.map((c) => (
            <option key={c.name} value={`custom:${c.name}`}>
              {c.label}
            </option>
          ))}
          {categories
            .filter((c) => c.project_type === 'mod')
            .map((c) => (
              <option key={c.name} value={c.name}>
                {formatCategoryName(c.name)}
              </option>
            ))}
        </select>
      </div>

      <div className="filter-section">
        <h3>Sort By</h3>
        <select value={sort} onChange={(e) => onSortChange(e.target.value)}>
          <option value="relevance">Relevance</option>
          <option value="downloads">Downloads</option>
          <option value="follows">Follows</option>
          <option value="newest">Newest</option>
          <option value="updated">Updated</option>
        </select>
      </div>

      <div className="filter-section">
        <h3>License</h3>
        <select value={license} onChange={(e) => onLicenseChange(e.target.value)}>
          <option value="">Any License</option>
          <option value="open_source">Open Source</option>
        </select>
      </div>

      <button className="btn-secondary clear-filters" onClick={onClear}>
        Clear Filters
      </button>
    </aside>
  );
}

function formatLoaderName(name) {
  return name.charAt(0).toUpperCase() + name.slice(1);
}

function formatCategoryName(name) {
  return name
    .split('-')
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join(' ');
}
