// Loads a JSON file. When the page is opened from disk (file://), the offline bundle
// provides all data in globalThis.__GAME_DATA__ because fetch() is blocked there.
export async function loadJson(path) {
  const embedded = globalThis.__GAME_DATA__;
  if (embedded && path in embedded) return embedded[path];
  const res = await fetch(path);
  if (!res.ok) throw new Error(`${path}: ${res.status}`);
  return res.json();
}
