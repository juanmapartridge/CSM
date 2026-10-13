// Categorías oficiales de la tienda. Todo producto debe quedar en una de estas.
export const STORE_CATEGORIES = ['COCINA', 'BAÑO', 'DECO', 'TEXTIL HOME', 'AROMAS', 'ALFOMBRAS'] as const;
export type StoreCategory = typeof STORE_CATEGORIES[number];

// Normaliza texto: mayúsculas, sin acentos, caracteres rotos (�) incluidos
export function norm(s: unknown): string {
  return String(s || '')
    .toUpperCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/Ñ/g, 'N')
    .trim();
}

// Mapeo directo de categorías viejas / del backup
const DIRECT_MAP: Record<string, StoreCategory> = {
  'COCINA': 'COCINA', 'KITCHEN': 'COCINA', 'DECOMADERA': 'COCINA',
  'BANO': 'BAÑO', 'BAÑO': 'BAÑO',
  'DECO': 'DECO', 'BANDEJAS': 'DECO',
  'TEXTIL HOME': 'TEXTIL HOME', 'TEXTIL': 'TEXTIL HOME', 'MANTAS': 'TEXTIL HOME', 'CORTINAS': 'TEXTIL HOME',
  'AROMAS': 'AROMAS',
  'ALFOMBRAS': 'ALFOMBRAS',
};

const RULES: Array<[StoreCategory, RegExp]> = [
  ['ALFOMBRAS', /ALFOM|ALFO\.|FELPUDO/],
  ['BAÑO', /BA[N\uFFFD]O\b|SHAMPOO|TOALLA|PORTA ROLLO|LAUNDRY|LAUDRY/],
  ['AROMAS', /DIFUSOR|DIFUOR|SPRAY|REFILL|SAHUM|SAHM|\bVELA|TE VERDE|NARANJA|FRUTOS|POMELO|VAINILLA|VERBENA|^COCO|MORA FRAMBUESA|LIMON JAZMIN|FRESAS/],
  ['TEXTIL HOME', /MANTA|MANTEL|ALMOH|ALMH|PILLOW|PACK ?X ?2|CAMINO|PIE GASA|CORTINA|CORT\.|C\.BLACKOUT|REPASADOR|TRAPO|SERVILLETAS X/],
  ['COCINA', /TAZA|\bCOPA|JARRA|BOTELL|FRAPERA|PANERA|FRASCO|LATAS|TARROS|SERVILLETERO|PORTA SERVILLETAS|POSA ?VASO|UTENSILIOS|KITCHEN|DETERGENTE|PLATO|TABLA|MATE|CARAMELERA|CAMPANA|BUDINERA|BIDINERA|DOBLEFONDO|REPA/],
];

// Devuelve la categoría oficial para un producto
export function resolveCategory(category: unknown, name?: unknown, subcategory?: unknown): StoreCategory {
  const cat = norm(category);
  const n = norm(name);
  const official = STORE_CATEGORIES.find(c => norm(c) === cat);
  if (official) return official;

  // Si viene con categoría conocida del backup, se respeta salvo que el nombre indique baño/alfombra/aroma
  const direct = DIRECT_MAP[cat];
  const text = `${n} ${norm(subcategory)}`;
  for (const [target, re] of RULES) {
    if (re.test(text)) {
      if (!direct || target === 'BAÑO' || target === 'ALFOMBRAS' || target === 'AROMAS') return target;
      break;
    }
  }
  return direct || 'DECO';
}
