import fs from 'fs/promises';
import path from 'path';
import { resolveCategory } from './categories';

function withOfficialCategories(list: any[]): any[] {
  return list.map(p => ({ ...p, category: resolveCategory(p.category, p.name, p.subcategory) }));
}

const defaultDataFilePath = path.join(process.cwd(), 'src', 'data.json');
const tmpDataFilePath = path.join('/tmp', 'csm_data.json');

// Memoria caché en caso de entornos serverless
let memoryCache: any[] | null = null;

// Obtiene los artículos del catálogo
export async function getProductsData(): Promise<any[]> {
  // 1. Si existe archivo temporal actualizado en /tmp, priorizarlo
  try {
    const tmpData = await fs.readFile(tmpDataFilePath, 'utf8');
    const parsed = JSON.parse(tmpData);
    if (Array.isArray(parsed) && parsed.length > 0) {
      memoryCache = withOfficialCategories(parsed);
      return memoryCache;
    }
  } catch {
    // No existe o no se pudo leer /tmp, continuamos
  }

  // 2. Leer de src/data.json empaquetado en el build
  try {
    const rawData = await fs.readFile(defaultDataFilePath, 'utf8');
    const parsed = JSON.parse(rawData);
    memoryCache = withOfficialCategories(parsed);
    return memoryCache;
  } catch (error) {
    // Si falla lectura en disco (ej. EROFS en serverless) pero hay memoria en caché, usarla
    if (memoryCache && Array.isArray(memoryCache) && memoryCache.length > 0) {
      return memoryCache;
    }
    console.error('Error al leer src/data.json:', error);
    return memoryCache || [];
  }
}

// Guarda los artículos del catálogo
export async function saveProductsData(products: any[]): Promise<boolean> {
  memoryCache = products;
  const jsonContent = JSON.stringify(products, null, 2);

  let savedLocal = false;

  // 1. Intentar guardar en src/data.json (funciona en entorno local / servidores con disco persistente)
  try {
    await fs.writeFile(defaultDataFilePath, jsonContent, 'utf8');
    savedLocal = true;
  } catch (err: any) {
    // En Vercel / serverless el sistema de archivos principal es de solo lectura (EROFS)
  }

  // 2. Intentar guardar en /tmp para entornos serverless (como Vercel)
  try {
    await fs.writeFile(tmpDataFilePath, jsonContent, 'utf8');
  } catch {
    // Si falla /tmp, ya queda guardado en memoryCache durante el ciclo de vida de la instancia
  }

  return true;
}
