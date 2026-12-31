// Cinematic ambient video loops per game — painterly, meditative, 5s.
// Falls back to hero image (heroImages.ts) then faculty cover (facultyCovers.ts).
// Videos live as .asset.json pointers in src/games/assets/videos/.

const modules = import.meta.glob("../assets/videos/*.mp4.asset.json", {
  eager: true,
}) as Record<string, { default: { url: string } }>;

const REGISTRY: Record<string, string> = {};
for (const [path, mod] of Object.entries(modules)) {
  const match = path.match(/videos\/(.+)\.mp4\.asset\.json$/);
  const url = mod.default.url;
  // Drop dead legacy asset URLs so cards fall back to their cover image
  // instead of firing repeated 404 video requests.
  if (match && url && !/^\/__l5e\//.test(url)) REGISTRY[match[1]] = url;
}

export function getGameVideo(gameId: string): string | undefined {
  return REGISTRY[gameId];
}