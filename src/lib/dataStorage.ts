import fs from 'fs/promises';
import path from 'path';
import os from 'os';
import { resolveCategory } from './categories';

function withOfficialCategories(list: any[]): any[] {
  return list.map(p => ({ ...p, category: resolveCategory(p.category, p.name, p.subcategory) }));
}

const defaultDataFilePath = path.join(process.cwd(), 'src', 'data.json');
const tmpDataFilePath = path.join(os.tmpdir(), 'csm_data.json');

declare global {
  var __csm_memory_cache: any[] | undefined;
}

// Obtiene los artículos del catálogo
export async function getProductsData(): Promise<any[]> {
  // 1. Si existe memoria global activa en tiempo de ejecución, priorizarla
  if (globalThis.__csm_memory_cache && Array.isArray(globalThis.__csm_memory_cache) && globalThis.__csm_memory_cache.length > 0) {
    return [...globalThis.__csm_memory_cache];
  }

  // 2. Si existe archivo temporal actualizado en tmp (serverless), priorizarlo
  try {
    const tmpData = await fs.readFile(tmpDataFilePath, 'utf8');
    const parsed = JSON.parse(tmpData);
    if (Array.isArray(parsed) && parsed.length > 0) {
      const normalized = withOfficialCategories(parsed);
      globalThis.__csm_memory_cache = normalized;
      return [...normalized];
    }
  } catch {
    // No existe o no se pudo leer tmp, continuamos
  }

  // 3. Leer de src/data.json empaquetado en el build
  try {
    const rawData = await fs.readFile(defaultDataFilePath, 'utf8');
    const parsed = JSON.parse(rawData);
    const normalized = withOfficialCategories(parsed);
    globalThis.__csm_memory_cache = normalized;
    return [...normalized];
  } catch (error) {
    if (globalThis.__csm_memory_cache && Array.isArray(globalThis.__csm_memory_cache) && globalThis.__csm_memory_cache.length > 0) {
      return [...globalThis.__csm_memory_cache];
    }
    console.error('Error al leer src/data.json:', error);
    return [];
  }
}

// Guarda los artículos del catálogo
export async function saveProductsData(products: any[]): Promise<boolean> {
  const normalized = withOfficialCategories(products);
  globalThis.__csm_memory_cache = normalized;
  const jsonContent = JSON.stringify(normalized, null, 2);

  // 1. Guardar en src/data.json (funciona en entorno local / servidores con disco persistente)
  try {
    await fs.writeFile(defaultDataFilePath, jsonContent, 'utf8');
  } catch (err: any) {
    // En Vercel / serverless el sistema de archivos principal es de solo lectura (EROFS)
  }

  // 2. Guardar en tmp para entornos serverless (como Vercel)
  try {
    await fs.writeFile(tmpDataFilePath, jsonContent, 'utf8');
  } catch {
    // Si falla tmp, ya queda guardado en globalThis.__csm_memory_cache
  }

  return true;
}
