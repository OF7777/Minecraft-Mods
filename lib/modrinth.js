const BASE_URL = 'https://api.modrinth.com/v2';

async function request(endpoint, params = {}) {
  const url = new URL(`${BASE_URL}${endpoint}`);
  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== '') {
      url.searchParams.set(key, Array.isArray(value) ? JSON.stringify(value) : value);
    }
  });

  const response = await fetch(url.toString(), {
    headers: { 'User-Agent': 'ModBrowser/1.0.0' },
    next: { revalidate: 60 },
  });

  if (!response.ok) {
    throw new Error(`API Error: ${response.status} ${response.statusText}`);
  }

  return response.json();
}

export async function searchProjects(query = '', options = {}) {
  const params = {
    query: query || undefined,
    limit: options.limit || 20,
    offset: options.offset || 0,
    index: options.sort || 'relevance',
    facets: [],
  };

  if (options.projectType) {
    params.facets.push([`project_type:${options.projectType}`]);
  }

  if (options.versions && options.versions.length > 0) {
    const versionFacets = options.versions.map((v) => `versions:${v}`);
    params.facets.push(versionFacets);
  }

  if (options.loaders && options.loaders.length > 0) {
    const loaderFacets = options.loaders.map((l) => `categories:${l}`);
    params.facets.push(loaderFacets);
  }

  if (options.categories && options.categories.length > 0) {
    const catFacets = options.categories.map((c) => `categories:${c}`);
    params.facets.push(catFacets);
  }

  if (options.license === 'open_source') {
    params.facets.push(['open_source:true']);
  }

  if (params.facets.length > 0) {
    params.facets = JSON.stringify(params.facets);
  } else {
    delete params.facets;
  }

  return request('/search', params);
}

export async function getProject(projectId) {
  return request(`/project/${projectId}`);
}

export async function getProjectVersions(projectId) {
  return request(`/project/${projectId}/version`);
}

export async function getMultipleProjects(ids) {
  return request('/projects', { ids: JSON.stringify(ids) });
}

export async function getCategories() {
  return request('/tag/category');
}

export async function getLoaders() {
  return request('/tag/loader');
}

export async function getGameVersions() {
  return request('/tag/game_version');
}
