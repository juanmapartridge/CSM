export const STORE_CATEGORIES = ['NAVIDAD', 'COCINA', 'BAÑO', 'DECO', 'TEXTIL HOME', 'AROMAS', 'ALFOMBRAS'] as const;
export type StoreCategory = typeof STORE_CATEGORIES[number];

export interface CategoryMeta {
  name: StoreCategory;
  slug: string;
  icon: string;
  image: string;
  tagline: string;
  description: string;
}

export const CATEGORIES_META: Record<StoreCategory, CategoryMeta> = {
  'NAVIDAD': {
    name: 'NAVIDAD',
    slug: 'NAVIDAD',
    icon: '',
    image: '/images/bazar_vase.jpg',
    tagline: 'Colección Fiestas & Magia',
    description: 'Árboles, pinos decorativos, coronas aterciopeladas, cascanueces y detalles festivos para tu hogar.'
  },
  'COCINA': {
    name: 'COCINA',
    slug: 'COCINA',
    icon: '',
    image: '/images/product1.jpg',
    tagline: 'Vajilla, menaje & cubertería',
    description: 'Tazas, platos, fuentes, frascos, tablas y detalles que visten tu mesa.'
  },
  'BAÑO': {
    name: 'BAÑO',
    slug: 'BAÑO',
    icon: '',
    image: '/images/product4.jpg',
    tagline: 'Accesorios & detalles de tocador',
    description: 'Dispensers, jaboneras, toallas, cestos y piezas que renuevan tu espacio.'
  },
  'DECO': {
    name: 'DECO',
    slug: 'DECO',
    icon: '',
    image: '/images/bazar_vase.jpg',
    tagline: 'Objetos con calidez & diseño',
    description: 'Jarrones, bandejas, floreros, lámparas y piezas de cerámica y madera.'
  },
  'TEXTIL HOME': {
    name: 'TEXTIL HOME',
    slug: 'TEXTIL HOME',
    icon: '',
    image: '/images/product2.jpg',
    tagline: 'Mantas, almohadones & cortinas',
    description: 'Tejidos nobles, gasas lavadas, manteles y fundas que aportan confort.'
  },
  'AROMAS': {
    name: 'AROMAS',
    slug: 'AROMAS',
    icon: '',
    image: '/images/product3.jpg',
    tagline: 'Difusores, velas & sprays',
    description: 'Fragancias envolventes de frutos, cítricos y flores para armonizar tus ambientes.'
  },
  'ALFOMBRAS': {
    name: 'ALFOMBRAS',
    slug: 'ALFOMBRAS',
    icon: '',
    image: '/images/product5.jpg',
    tagline: 'Felpudos, pies de cama & rústicas',
    description: 'Texturas naturales, fibras y yute para dar bienvenida y calidez a cada piso.'
  }
};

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
  'NAVIDAD': 'NAVIDAD',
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

export function getCashDiscountPercent(category?: unknown): number {
  return norm(category) === 'NAVIDAD' ? 15 : 10;
}
