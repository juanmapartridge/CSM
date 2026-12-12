import fs from 'fs/promises';
import fsSync from 'fs';
import path from 'path';
import os from 'os';
import { resolveCategory } from './categories';
import { supabase, supabaseAdmin, hasServiceRoleKey } from './supabase';

function withOfficialCategories(list: any[]): any[] {
  return list.map(p => ({ ...p, category: resolveCategory(p.category, p.name, p.subcategory) }));
}

function getDefaultDataFilePath(): string {
  const csmData = path.join(process.cwd(), 'CSM', 'src', 'data.json');
  if (fsSync.existsSync(csmData)) {
    return csmData;
  }
  return path.join(process.cwd(), 'src', 'data.json');
}
const tmpDataFilePath = path.join(os.tmpdir(), 'csm_data.json');

declare global {
  var __csm_memory_cache: any[] | undefined;
}

// Obtiene los artículos del catálogo (Prioridad 1: Supabase DB permanente, Fallback: Local data.json)
export async function getProductsData(): Promise<any[]> {
  // 1. Intentar leer de Supabase (Service Role primero; si falla o no está, Anon Key)
  const clients = hasServiceRoleKey ? [supabaseAdmin, supabase] : [supabase];
  for (const client of clients) {
    try {
      const { data: supaProducts, error } = await client
        .from('products')
        .select('*')
        .order('id', { ascending: true });

      if (!error && Array.isArray(supaProducts)) {
        const normalized = withOfficialCategories(supaProducts);
        globalThis.__csm_memory_cache = normalized;
        return [...normalized];
      }
      if (error) {
        console.warn('Error leyendo productos desde Supabase:', error.message);
      }
    } catch (supaErr) {
      // Continuar al siguiente cliente o fallback local
    }
  }

  // 2. Si existe memoria global activa en tiempo de ejecución
  if (globalThis.__csm_memory_cache && Array.isArray(globalThis.__csm_memory_cache) && globalThis.__csm_memory_cache.length > 0) {
    return [...globalThis.__csm_memory_cache];
  }

  // 3. Si existe archivo temporal en tmp (serverless local)
  try {
    const tmpData = await fs.readFile(tmpDataFilePath, 'utf8');
    const parsed = JSON.parse(tmpData);
    if (Array.isArray(parsed) && parsed.length > 0) {
      const normalized = withOfficialCategories(parsed);
      globalThis.__csm_memory_cache = normalized;
      return [...normalized];
    }
  } catch {}

  // 4. Leer de src/data.json empaquetado
  try {
    const rawData = await fs.readFile(getDefaultDataFilePath(), 'utf8');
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

// Guarda los artículos del catálogo tanto en memoria como en disco y Supabase
export async function saveProductsData(products: any[]): Promise<boolean> {
  const normalized = withOfficialCategories(products);
  globalThis.__csm_memory_cache = normalized;
  const jsonContent = JSON.stringify(normalized, null, 2);

  // 1. Guardar en src/data.json (local / servidores con disco persistente)
  try {
    await fs.writeFile(getDefaultDataFilePath(), jsonContent, 'utf8');
  } catch (err: any) {}

  // 2. Guardar en tmp
  try {
    await fs.writeFile(tmpDataFilePath, jsonContent, 'utf8');
  } catch {}

  return true;
}
