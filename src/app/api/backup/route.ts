import { NextResponse } from 'next/server';
import { getProductsData, saveProductsData } from '@/lib/dataStorage';
import { isAuthenticatedServer } from '@/lib/auth';
import { resolveCategory } from '@/lib/categories';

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

// POST: Cargar backup desde un archivo JSON (Protegido para administrador)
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

    // Normalizar estructura sin asumir datos inventados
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
      
      // Stock quantity
      const stock = typeof p.qty !== 'undefined' ? Number(p.qty) : (Number(p.stock) || 0);

      // Precio en pesos
      const price = Number(p.price) || 0;
      const originalPrice = p.originalPrice ? Number(p.originalPrice) : undefined;

      // Descripción basada en datos reales
      const autoDescription = p.description 
        ? String(p.description) 
        : [brand, subcategory || category, color ? `Color: ${color}` : '', size ? `Talle: ${size}` : '']
            .filter(Boolean)
            .join(' • ');

      // Imagen existente o fallback
      const image = p.image || '/images/bazar_cutlery.jpg';

      return {
        id,
        code,
        name,
        description: autoDescription,
        price,
        originalPrice,
        stock,
        qty: stock,
        category,
        subcategory,
        brand,
        color,
        size,
        supplier,
        image,
        isPromotion: Boolean(p.isPromotion)
      };
    });

    await saveProductsData(normalizedProducts);
    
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
