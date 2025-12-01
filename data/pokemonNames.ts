export const POKEMON_NAME_MAP: Record<string, string> = {
  archeduc: "Archéduc",
  bekaglacon: "Bekaglaçon",
  charibari: "Charibari",
  chelours: "Chelours",
  chochodile: "Chochodile",
  clamiral: "Clamiral",
  clamiral_hisui: "Clamiral de Hisui",
  cliticlic: "Cliticlic",
  cosmog: "Cosmog",
  craparoi: "Craparoi",
  croaporal: "Croâporal",
  dialga: "Dialga",
  dialga_origin: "Dialga (Forme Originelle)",
  diancie: "Diancie",
  dimocles: "Dimoclès",
  dracolosse: "Dracolosse",
  ekaiser: "Ékaïser",
  electrode: "Électrode",
  elekid: "Élekid",
  embrochet: "Embrochet",
  ethernatos: "Éthernatos",
  feuforeve: "Feuforêve",
  floette: "Floette",
  fouinar: "Fouinar",
  gardevoir: "Gardevoir",
  germeclat: "Germéclat",
  giratina_origin: "Giratina (Forme Originelle)",
  goupelin: "Goupelin",
  hexagel: "Hexagel",
  kirlia: "Kirlia",
  kyurem: "Kyurem",
  lezargus: "Lézargus",
  lokhlass: "Lokhlass",
  lunala: "Lunala",
  malosse: "Malosse",
  marshadow: "Marshadow",
  melmetal: "Melmetal",
  milobellus: "Milobellus",
  mew: "Mew",
  mewtwo_mega_y: "Mewtwo (Méga-Évolution Y)",
  moumouflon: "Moumouflon",
  moustillon: "Moustillon",
  nigosier: "Nigosier",
  nostenfer: "Nostenfer",
  patachiot: "Patachiot",
  ponchiot: "Ponchiot",
  pyronille: "Pyronille",
  regieleki: "Regieleki",
  regigigas: "Regigigas",
  roigada: "Roigada",
  sarmurai: "Sarmuraï",
  sorcilence: "Sorcilence",
  strassie: "Strassie",
  trioxhydre: "Trioxhydre",
  trousselin: "Trousselin",
  tygnon: "Tygnon",
  zarbi: "Zarbi",
  zarude: "Zarude",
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

