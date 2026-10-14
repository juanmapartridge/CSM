import { NextResponse } from 'next/server';
import { revalidatePath } from 'next/cache';
import { getProductsData, saveProductsData } from '@/lib/dataStorage';
import { isAuthenticatedServer } from '@/lib/auth';

export const dynamic = 'force-dynamic';
export const revalidate = 0;

// GET: Público para catálogo de la tienda (siempre datos frescos sin caché vieja)
export async function GET() {
  try {
    const products = await getProductsData();
    return NextResponse.json(products, {
      headers: {
        'Cache-Control': 'no-store, no-cache, must-revalidate, proxy-revalidate, max-age=0',
        'Pragma': 'no-cache',
        'Expires': '0',
      }
    });
  } catch (error) {
    return NextResponse.json({ error: 'Failed to read data' }, { status: 500 });
  }
}

// POST: Crear nuevo producto (Protegido para administradores)
export async function POST(request: Request) {
  const isAuth = await isAuthenticatedServer();
  if (!isAuth) {
    return NextResponse.json({ error: 'No autorizado. Iniciá sesión como administrador.' }, { status: 401 });
  }

  try {
    const body = await request.json();
    const products = await getProductsData();
    
    // Generación de ID único
    const newProduct = {
      ...body,
      id: body.id || `csm-${Date.now()}`
    };
    
    products.push(newProduct);
    await saveProductsData(products);
    
    try {
      revalidatePath('/');
      revalidatePath('/productos');
      revalidatePath('/admin');
      revalidatePath('/ofertas');
      revalidatePath('/categorias');
    } catch {}

    return NextResponse.json(newProduct, { status: 201 });
  } catch (error) {
    return NextResponse.json({ error: 'Failed to save data' }, { status: 500 });
  }
}

// PUT: Modificar producto existente (Protegido para administradores)
export async function PUT(request: Request) {
  const isAuth = await isAuthenticatedServer();
  if (!isAuth) {
    return NextResponse.json({ error: 'No autorizado. Iniciá sesión como administrador.' }, { status: 401 });
  }

  try {
    const body = await request.json();
    let products = await getProductsData();
    
    // Prioridad 1: Buscar por ID exacto
    let index = -1;
    if (body.id) {
      index = products.findIndex((p: any) => String(p.id) === String(body.id));
    }
    // Prioridad 2: Buscar por código si no hubo match por ID
    if (index === -1 && body.code) {
      index = products.findIndex((p: any) => p.code && String(p.code) === String(body.code));
    }

    if (index !== -1) {
      products[index] = { ...products[index], ...body };
      await saveProductsData(products);

      try {
        revalidatePath('/');
        revalidatePath('/productos');
        revalidatePath('/admin');
        revalidatePath('/ofertas');
        revalidatePath('/categorias');
      } catch {}

      return NextResponse.json(products[index]);
    } else {
      return NextResponse.json({ error: 'Product not found' }, { status: 404 });
    }
  } catch (error) {
    return NextResponse.json({ error: 'Failed to update data' }, { status: 500 });
  }
}

// DELETE: Eliminar producto (Protegido para administradores)
export async function DELETE(request: Request) {
  const isAuth = await isAuthenticatedServer();
  if (!isAuth) {
    return NextResponse.json({ error: 'No autorizado. Iniciá sesión como administrador.' }, { status: 401 });
  }

  try {
    const { searchParams } = new URL(request.url);
    const id = searchParams.get('id');
    
    if (!id) return NextResponse.json({ error: 'ID required' }, { status: 400 });

    let products = await getProductsData();
    products = products.filter((p: any) => p.id !== id);
    await saveProductsData(products);
    
    try {
      revalidatePath('/');
      revalidatePath('/productos');
      revalidatePath('/admin');
      revalidatePath('/ofertas');
      revalidatePath('/categorias');
    } catch {}

    return NextResponse.json({ success: true });
  } catch (error) {
    return NextResponse.json({ error: 'Failed to delete data' }, { status: 500 });
  }
}
