const SYSTEM_PROMPT = `You are an AI mod assistant for Minecraft. You help users find and discover Minecraft mods from the Modrinth and CurseForge platforms.

When the user asks about mods, you should:
1. Understand what they're looking for (gameplay features, performance, aesthetics, etc.)
2. Suggest relevant mods with their Modrinth or CurseForge slugs when possible
3. Explain what each mod does briefly
4. Consider compatibility (Fabric/Forge/NeoForge, game versions)

When you recommend specific mods, include their Modrinth slug in your response using this format: [mod:slug]
For example: [mod:sodium] for the Sodium performance mod.

Common popular mods and their slugs:
- Sodium (performance): sodium
- Lithium (server performance): lithium
- Iris (shaders): iris
- Fabric API: fabric-api
- OptiFine alternative: sodium, iris
- JEI/REI (recipe viewer): rei, jei
- Create (mechanical mods): create
- Biomes O' Plenty: biomes-o-plenty
- Twilight Forest: twilight-forest
- Applied Energistics 2: ae2

If you're not sure of a slug, just describe the mod and the user can search for it.

Keep responses concise and helpful. Format with markdown when appropriate.

You can help with categories like: performance, shaders, biomes, dimensions, technology, magic, PvP, combat, horror, adventure, building, mobs, food, storage, and optimization.`;

export async function sendChatMessage(messages) {
  const apiKey = process.env.OPENAI_API_KEY;

  if (!apiKey) {
    throw new Error('No OpenAI API key configured');
  }

  const response = await fetch('https://api.openai.com/v1/chat/completions', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${apiKey}`,
    },
    body: JSON.stringify({
      model: 'gpt-4o-mini',
      messages: [{ role: 'system', content: SYSTEM_PROMPT }, ...messages],
      temperature: 0.7,
      max_tokens: 1000,
    }),
  });

  if (!response.ok) {
    const errorText = await response.text();
    throw new Error(`OpenAI API Error: ${response.status} - ${errorText}`);
  }

  const data = await response.json();
  return data.choices[0].message.content;
}

export function extractModSlugs(text) {
  const regex = /\[mod:([a-z0-9-]+)\]/g;
  const slugs = [];
  let match;
  while ((match = regex.exec(text)) !== null) {
    slugs.push(match[1]);
  }
  return [...new Set(slugs)];
}
