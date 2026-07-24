const BASE_URL = 'https://api.curseforge.com/v1';
const GAME_ID = 432;

async function cfRequest(endpoint, params = {}) {
  const url = new URL(`${BASE_URL}${endpoint}`);
  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== '') {
      url.searchParams.set(key, value);
    }
  });

  const response = await fetch(url.toString(), {
    headers: {
      'x-api-key': process.env.CURSEFORGE_API_KEY,
      Accept: 'application/json',
    },
    next: { revalidate: 60 },
  });

  if (!response.ok) {
    const error = await response.json().catch(() => ({ message: response.statusText }));
    throw new Error(`CurseForge API Error: ${response.status} - ${error.message || 'Unknown error'}`);
  }

  const data = await response.json();
  return data.data;
}

export async function searchMods(query = '', options = {}) {
  const params = {
    gameId: GAME_ID,
    searchFilter: query || undefined,
    index: options.sort || 'featured',
    pageSize: options.limit || 20,
    pageNumber: Math.floor((options.offset || 0) / (options.limit || 20)) + 1,
    gameVersion: options.versions?.[0] || undefined,
    modLoaderType: options.loaders?.[0] ? getLoaderId(options.loaders[0]) : undefined,
    categoryId: options.categories?.[0] ? getCategoryId(options.categories[0]) : undefined,
    sortField: getSortField(options.sort),
  };

  Object.keys(params).forEach((key) => {
    if (params[key] === undefined) delete params[key];
  });

  return cfRequest('/mods/search', params);
}

export async function getMod(modId) {
  return cfRequest(`/mods/${modId}`);
}

export async function getModFiles(modId, options = {}) {
  const params = {
    gameVersion: options.version || undefined,
    modLoaderType: options.loader ? getLoaderId(options.loader) : undefined,
  };

  Object.keys(params).forEach((key) => {
    if (params[key] === undefined) delete params[key];
  });

  return cfRequest(`/mods/${modId}/files`, params);
}

export async function getCategories() {
  return cfRequest('/categories', { gameId: GAME_ID });
}

function getLoaderId(name) {
  const loaders = {
    fabric: 4,
    forge: 1,
    neoforge: 6,
    quilt: 5,
    liteloader: 2,
    modloader: 3,
    rift: 7,
  };
  return loaders[name] || undefined;
}

function getCategoryId(name) {
  const categories = {
    adventure: 4477,
    cursed: 4482,
    economy: 4476,
    equipment: 4475,
    food: 4472,
    'game-mechanics': 4483,
    library: 421,
    magic: 4470,
    management: 4474,
    minigame: 4471,
    mobs: 4473,
    optimization: 4480,
    social: 4478,
    storage: 4479,
    technology: 4469,
    transportation: 4481,
    utility: 4468,
    worldgen: 4467,
  };
  return categories[name] || undefined;
}

function getSortField(sort) {
  const sorts = {
    relevance: 0,
    downloads: 1,
    newest: 2,
    updated: 3,
    follows: 4,
  };
  return sorts[sort] ?? 0;
}

export { getLoaderId, getCategoryId };
