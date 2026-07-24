'use client';

import { useState, useEffect, useCallback } from 'react';
import FiltersPanel from './FiltersPanel';
import ModCard from './ModCard';
import ModDetailModal from './ModDetailModal';
import RecentlyViewed, { saveRecentMod } from './RecentlyViewed';
import { searchProjects, getProject, getProjectVersions, getCategories, getLoaders, getGameVersions } from '@/lib/modrinth';
import { searchMods, getMod, getModFiles } from '@/lib/curseforge';

export default function LibrarySection() {
  const [source, setSource] = useState('modrinth');
  const [query, setQuery] = useState('');
  const [debouncedQuery, setDebouncedQuery] = useState('');
  const [page, setPage] = useState(0);
  const [sort, setSort] = useState('relevance');
  const [selectedVersion, setSelectedVersion] = useState('');
  const [selectedLoaders, setSelectedLoaders] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState('');
  const [customCategory, setCustomCategory] = useState('');
  const [license, setLicense] = useState('');
  const [viewMode, setViewMode] = useState('grid');
  const [totalHits, setTotalHits] = useState(0);
  const [mods, setMods] = useState([]);
  const [loading, setLoading] = useState(false);
  const [selectedMod, setSelectedMod] = useState(null);
  const [selectedVersions, setSelectedVersions] = useState([]);
  const [filterData, setFilterData] = useState({ versions: [], categories: [], loaders: [] });
  const [recentKey, setRecentKey] = useState(0);

  useEffect(() => {
    const timer = setTimeout(() => setDebouncedQuery(query), 400);
    return () => clearTimeout(timer);
  }, [query]);

  useEffect(() => {
    loadFilters();
  }, []);

  useEffect(() => {
    setPage(0);
  }, [debouncedQuery, selectedVersion, selectedLoaders, selectedCategory, sort, license, source]);

  useEffect(() => {
    performSearch();
  }, [debouncedQuery, page, sort, selectedVersion, selectedLoaders, selectedCategory, customCategory, license, source]);

  const loadFilters = async () => {
    try {
      const [versions, categories, loaders] = await Promise.all([
        getGameVersions(),
        getCategories(),
        getLoaders(),
      ]);
      setFilterData({
        versions: versions.filter((v) => v.version_type === 'release').slice(0, 30),
        categories: categories.filter((c) => c.project_type === 'mod'),
        loaders: loaders.filter((l) => l.supported_project_types.includes('mod')),
      });
    } catch (error) {
      console.error('Failed to load filters:', error);
    }
  };

  const performSearch = async () => {
    setLoading(true);
    try {
      let searchQuery = debouncedQuery;
      if (customCategory) {
        searchQuery = searchQuery ? `${searchQuery} ${customCategory}` : customCategory;
      }

      const options = {
        limit: 20,
        offset: page * 20,
        sort,
        versions: selectedVersion ? [selectedVersion] : [],
        loaders: selectedLoaders,
        categories: selectedCategory && !selectedCategory.startsWith('custom:') ? [selectedCategory] : [],
        license,
        projectType: 'mod',
      };

      let results;
      if (source === 'curseforge') {
        const cfResults = await searchMods(searchQuery, options);
        results = {
          total_hits: cfResults.pagination?.totalCount || 0,
          hits: (cfResults.data || []).map(normalizeCurseForgeMod),
        };
      } else {
        results = await searchProjects(searchQuery, options);
      }

      setTotalHits(results.total_hits || 0);
      setMods(results.hits || []);
    } catch (error) {
      console.error('Search failed:', error);
      setMods([]);
    } finally {
      setLoading(false);
    }
  };

  const handleModClick = async (mod) => {
    try {
      let project, versions;
      const modId = mod.project_id || mod.id;
      const modSource = mod.source || source;
      
      if (modSource === 'curseforge') {
        [project, versions] = await Promise.all([
          getMod(modId),
          getModFiles(modId),
        ]);
        project = normalizeCurseForgeDetail(project);
        versions = versions.map(normalizeCurseForgeVersion);
      } else {
        [project, versions] = await Promise.all([
          getProject(modId),
          getProjectVersions(modId),
        ]);
      }
      saveRecentMod({ ...project, source: modSource });
      setSelectedMod(project);
      setSelectedVersions(versions);
      setRecentKey((k) => k + 1);
    } catch (error) {
      console.error('Failed to load mod details:', error);
    }
  };

  const handleLoaderChange = (loader, checked) => {
    setSelectedLoaders((prev) => (checked ? [...prev, loader] : prev.filter((l) => l !== loader)));
  };

  const handleCategoryChange = (value) => {
    if (value.startsWith('custom:')) {
      setCustomCategory(value.replace('custom:', ''));
      setSelectedCategory('');
    } else {
      setCustomCategory('');
      setSelectedCategory(value);
    }
  };

  const clearFilters = () => {
    setSelectedVersion('');
    setSelectedLoaders([]);
    setSelectedCategory('');
    setCustomCategory('');
    setLicense('');
    setSort('relevance');
  };

  const totalPages = Math.ceil(totalHits / 20);
  const currentPage = page + 1;

  return (
    <section className="library-section">
      <div className="library-header">
        <h2>Mod Library</h2>
        <div className="source-toggle">
          <button className={`source-btn ${source === 'modrinth' ? 'active' : ''}`} onClick={() => setSource('modrinth')}>
            <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
              <path d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5" />
            </svg>
            Modrinth
          </button>
          <button className={`source-btn ${source === 'curseforge' ? 'active' : ''}`} onClick={() => setSource('curseforge')}>
            <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
              <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-2 15l-5-5 1.41-1.41L10 14.17l7.59-7.59L19 8l-9 9z" />
            </svg>
            CurseForge
          </button>
        </div>
        <div className="search-container">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <circle cx="11" cy="11" r="8" />
            <path d="m21 21-4.35-4.35" />
          </svg>
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search mods..."
            autoComplete="off"
          />
        </div>
      </div>

      <div className="main-content">
        <FiltersPanel
          versions={filterData.versions}
          categories={filterData.categories}
          loaders={filterData.loaders}
          selectedVersion={selectedVersion}
          selectedLoaders={selectedLoaders}
          selectedCategory={selectedCategory}
          sort={sort}
          license={license}
          onVersionChange={setSelectedVersion}
          onLoaderChange={handleLoaderChange}
          onCategoryChange={handleCategoryChange}
          onSortChange={setSort}
          onLicenseChange={setLicense}
          onClear={clearFilters}
        />

        <main className="mods-panel">
          <div className="mods-header">
            <span className="results-count">
              {loading ? 'Loading...' : `${totalHits.toLocaleString()} mods found`}
            </span>
            <div className="view-toggles">
              <button className={`btn-icon ${viewMode === 'grid' ? 'active' : ''}`} onClick={() => setViewMode('grid')}>
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <rect x="3" y="3" width="7" height="7" />
                  <rect x="14" y="3" width="7" height="7" />
                  <rect x="3" y="14" width="7" height="7" />
                  <rect x="14" y="14" width="7" height="7" />
                </svg>
              </button>
              <button className={`btn-icon ${viewMode === 'list' ? 'active' : ''}`} onClick={() => setViewMode('list')}>
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <line x1="8" y1="6" x2="21" y2="6" />
                  <line x1="8" y1="12" x2="21" y2="12" />
                  <line x1="8" y1="18" x2="21" y2="18" />
                  <line x1="3" y1="6" x2="3.01" y2="6" />
                  <line x1="3" y1="12" x2="3.01" y2="12" />
                  <line x1="3" y1="18" x2="3.01" y2="18" />
                </svg>
              </button>
            </div>
          </div>

          <RecentlyViewed onModClick={handleModClick} refreshKey={recentKey} />

          <div className={`mods-grid ${viewMode === 'list' ? 'list-view' : 'grid-view'}`}>
            {loading ? (
              <div className="loading-state">
                <div className="spinner" />
              </div>
            ) : mods.length === 0 ? (
              <div className="empty-state">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <circle cx="11" cy="11" r="8" />
                  <path d="m21 21-4.35-4.35" />
                </svg>
                <h3>No mods found</h3>
                <p>Try adjusting your search or filters</p>
              </div>
            ) : (
              mods.map((mod) => <ModCard key={mod.project_id} mod={mod} onClick={handleModClick} />)
            )}
          </div>

          <div className="pagination">
            <button className="btn-secondary" disabled={page === 0} onClick={() => setPage((p) => p - 1)}>
              Previous
            </button>
            <span className="page-info">
              Page {currentPage} of {totalPages || 1}
            </span>
            <button className="btn-secondary" disabled={currentPage >= totalPages} onClick={() => setPage((p) => p + 1)}>
              Next
            </button>
          </div>
        </main>
      </div>

      {selectedMod && (
        <ModDetailModal
          mod={selectedMod}
          versions={selectedVersions}
          source={source}
          onClose={() => setSelectedMod(null)}
        />
      )}
    </section>
  );
}

function normalizeCurseForgeMod(mod) {
  const logo = mod.logo?.url || '';
  const authors = mod.authors || [];
  const authorName = authors.length > 0 ? authors[0].name : 'Unknown';
  const latestFiles = mod.latestFiles || [];
  const latestFile = latestFiles.length > 0 ? latestFiles[0] : null;
  const versions = latestFile ? latestFile.gameVersions || [] : [];

  return {
    project_id: String(mod.id),
    project_type: 'mod',
    slug: mod.slug || String(mod.id),
    author: authorName,
    title: mod.name,
    description: mod.summary || '',
    categories: (mod.categories || []).map((c) => c.name),
    versions: versions.slice(-2),
    downloads: mod.downloadCount || 0,
    follows: mod.likeCount || 0,
    icon_url: logo,
    date_created: mod.dateCreated || '',
    date_modified: mod.dateModified || '',
    latest_version: latestFile ? String(latestFile.id) : '',
    license: mod.license?.name || '',
    client_side: 'optional',
    server_side: 'optional',
    gallery: [],
    featured_gallery: null,
    color: null,
  };
}

function normalizeCurseForgeDetail(mod) {
  return {
    id: String(mod.id),
    slug: mod.slug || String(mod.id),
    title: mod.name,
    description: typeof mod.summary === 'string' ? mod.summary : '',
    body: typeof mod.summary === 'string' ? mod.summary : '',
    icon_url: mod.logo?.url || '',
    downloads: mod.downloadCount || 0,
    followers: mod.likeCount || 0,
    published: mod.dateCreated,
    updated: mod.dateModified,
    categories: (mod.categories || []).map((c) => c.name),
    license: typeof mod.license === 'object' ? mod.license?.name || 'Unknown' : 'Unknown',
    links: {
      website: mod.links?.websiteUrl || `https://www.curseforge.com/minecraft/mc-mods/${mod.slug}`,
      source: mod.links?.sourceUrl || '',
      issues: mod.links?.issuesUrl || '',
      wiki: mod.links?.wikiUrl || '',
    },
  };
}

function normalizeCurseForgeVersion(file) {
  return {
    id: String(file.id),
    name: file.displayName || `v${file.fileFingerprint || file.id}`,
    version_number: file.displayName || '',
    game_versions: file.gameVersions || [],
    loaders: (file.gameVersions || []).filter((v) => ['Fabric', 'Forge', 'NeoForge', 'Quilt'].includes(v)),
    files: [
      {
        url: file.downloadUrl,
        primary: true,
        size: file.fileLength || 0,
      },
    ],
    date_created: file.fileDate,
  };
}
