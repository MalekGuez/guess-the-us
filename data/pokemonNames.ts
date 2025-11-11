export const POKEMON_NAME_MAP: Record<string, string> = {
  feuforeve: "Feuforêve",
  roigada: "Roigada",
  zarbi: "Zarbi",
  zygarde: "Zygarde",
};

export function getPokemonDisplayName(fileName: string) {
  const baseName = fileName.replace(/\.[^/.]+$/, "");
  const normalized = baseName.toLowerCase();

  if (POKEMON_NAME_MAP[normalized]) {
    return POKEMON_NAME_MAP[normalized];
  }

  return baseName.replace(/[-_]/g, " ").trim();
}

