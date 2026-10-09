import { NextResponse } from 'next/server';
import { getProductsData, saveProductsData } from '@/lib/dataStorage';
import { isAuthenticatedServer } from '@/lib/auth';

// GET: Público para catálogo de la tienda
export async function GET() {
  try {
    const products = await getProductsData();
    return NextResponse.json(products);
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
    
    const index = products.findIndex((p: any) => p.id === body.id || (p.code && p.code === body.code));
    if (index !== -1) {
      products[index] = { ...products[index], ...body };
      await saveProductsData(products);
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
    
    return NextResponse.json({ success: true });
  } catch (error) {
    return NextResponse.json({ error: 'Failed to delete data' }, { status: 500 });
  }
}
