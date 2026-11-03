import { NextResponse } from 'next/server';
import { revalidatePath } from 'next/cache';
import { getProductsData, saveProductsData } from '@/lib/dataStorage';
import { isAuthenticatedServer } from '@/lib/auth';
import { resolveCategory } from '@/lib/categories';
import { supabaseAdmin } from '@/lib/supabase';

// GET: Descargar backup de la base de datos (Protegido para administrador)
export async function GET() {
  const isAuth = await isAuthenticatedServer();
  if (!isAuth) {
    return NextResponse.json({ error: 'No autorizado. Iniciá sesión como administrador.' }, { status: 401 });
  }

  try {
    const products = await getProductsData();
    
    // Devolvemos el formato estándar con clave stock para compatibilidad total
    const backupPayload = {
      timestamp: new Date().toISOString(),
      count: products.length,
      stock: products
    };

    return new NextResponse(JSON.stringify(backupPayload, null, 2), {
      status: 200,
      headers: {
        'Content-Type': 'application/json',
        'Content-Disposition': 'attachment; filename="backup-casamuchomas.json"',
      },
    });
  } catch (error) {
    return NextResponse.json({ error: 'Error al exportar backup' }, { status: 500 });
  }
}

// POST: Cargar backup desde un archivo JSON y sincronizar de forma permanente con Supabase
export async function POST(request: Request) {
  const isAuth = await isAuthenticatedServer();
  if (!isAuth) {
    return NextResponse.json({ error: 'No autorizado. Iniciá sesión como administrador.' }, { status: 401 });
  }

  try {
    const body = await request.json();
    
    // Detectar array de productos en diferentes formatos de backup comunes
    let rawItems: any[] = [];

    if (Array.isArray(body)) {
      rawItems = body;
    } else if (body && Array.isArray(body.stock)) {
      rawItems = body.stock;
    } else if (body && Array.isArray(body.products)) {
      rawItems = body.products;
    } else if (body && Array.isArray(body.articulos)) {
      rawItems = body.articulos;
    } else {
      return NextResponse.json({ 
        error: 'El formato de archivo no es válido. Debe contener un array o un objeto con la propiedad "stock".' 
      }, { status: 400 });
    }

    if (rawItems.length === 0) {
      return NextResponse.json({ error: 'El archivo no contiene productos.' }, { status: 400 });
    }

    // Obtener productos actuales para preservar fotos ya subidas si el JSON nuevo no las trae
    const existingProducts = await getProductsData();
    const existingMap = new Map<string, any>();
    existingProducts.forEach((p: any) => {
      if (p.id) existingMap.set(String(p.id), p);
      if (p.code) existingMap.set(String(p.code), p);
    });

    // Normalizar estructura sin perder fotos ni datos previos
    const normalizedProducts = rawItems.map((p, idx) => {
      const code = p.code ? String(p.code).trim() : '';
      const id = code || (p.id ? String(p.id) : `prod-${Date.now()}-${idx}`);
      const name = p.name ? String(p.name).trim() : 'Artículo sin nombre';
      const subcategory = p.subcategory ? String(p.subcategory).trim() : '';
      const category = resolveCategory(p.category, name, subcategory);
      const brand = p.brand ? String(p.brand).trim() : '';
      const color = p.color ? String(p.color).trim() : '';
      const size = p.size ? String(p.size).trim() : '';
      const supplier = p.supplier ? String(p.supplier).trim() : '';
      
      // Stock
      const stock = typeof p.qty !== 'undefined' ? Number(p.qty) : (Number(p.stock) || 0);

      // Precios
      const price = Number(p.price) || 0;
      const originalPrice = p.originalPrice ? Number(p.originalPrice) : undefined;

      // Descripción
      const autoDescription = p.description 
        ? String(p.description) 
        : [brand, subcategory || category, color ? `Color: ${color}` : '', size ? `Talle: ${size}` : '']
            .filter(Boolean)
            .join(' • ');

      // Preservar fotos existentes si el JSON viene sin fotos
      const existing = existingMap.get(id) || (code ? existingMap.get(code) : null);
      let image = (p.image && String(p.image).trim()) || '';
      let images: string[] = Array.isArray(p.images) ? p.images.filter(Boolean) : [];

      if (!image && existing?.image && existing.image !== '/images/bazar_cutlery.jpg') {
        image = existing.image;
      }
      if (images.length === 0 && existing?.images && existing.images.length > 0) {
        images = existing.images;
      }

      if (!image) {
        image = images[0] || '/images/bazar_cutlery.jpg';
      }
      if (images.length === 0) {
        images = [image];
      }

      return {
        id,
        code: code || null,
        name,
        description: autoDescription,
        price,
        originalPrice: originalPrice || null,
        stock,
        qty: stock,
        category,
        subcategory: subcategory || null,
        brand: brand || null,
        color: color || null,
        size: size || null,
        supplier: supplier || null,
        image,
        images,
        isPromotion: Boolean(p.isPromotion)
      };
    });

    // 1. Guardar de forma masiva y permanente en Supabase (en lotes de 50)
    try {
      const batchSize = 50;
      for (let i = 0; i < normalizedProducts.length; i += batchSize) {
        const batch = normalizedProducts.slice(i, i + batchSize).map(p => ({
          id: p.id,
          code: p.code,
          name: p.name,
          description: p.description,
          price: p.price,
          originalPrice: p.originalPrice,
          stock: p.stock,
          qty: p.qty,
          category: p.category,
          subcategory: p.subcategory,
          brand: p.brand,
          color: p.color,
          size: p.size,
          supplier: p.supplier,
          image: p.image,
          images: p.images,
          isPromotion: p.isPromotion
        }));

        const { error: upsertErr } = await supabaseAdmin
          .from('products')
          .upsert(batch, { onConflict: 'id' });

        if (upsertErr) {
          console.warn(`Aviso al subir lote ${i} a Supabase:`, upsertErr.message);
        }
      }
    } catch (supaErr) {
      console.warn('Error sincronizando con Supabase:', supaErr);
    }

    // 2. Guardar en caché y archivo local de respaldo
    await saveProductsData(normalizedProducts);
    
    try {
      revalidatePath('/');
      revalidatePath('/productos');
      revalidatePath('/admin');
      revalidatePath('/ofertas');
      revalidatePath('/categorias');
    } catch {}

    return NextResponse.json({ 
      success: true, 
      count: normalizedProducts.length, 
      data: normalizedProducts 
    });
  } catch (error) {
    console.error('Error procesando backup:', error);
    return NextResponse.json({ error: 'Error al procesar el archivo JSON' }, { status: 500 });
  }
}
