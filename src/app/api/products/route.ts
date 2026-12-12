import { NextResponse } from 'next/server';
import { revalidatePath } from 'next/cache';
import { getProductsData, saveProductsData } from '@/lib/dataStorage';
import { isAuthenticatedServer } from '@/lib/auth';
import { supabaseAdmin } from '@/lib/supabase';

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
      id: body.id ? String(body.id) : `csm-${Date.now()}`
    };

    // 1. Guardar en Supabase permanente si la tabla está disponible
    const { error: supaErr } = await supabaseAdmin.from('products').upsert({
      id: newProduct.id,
      code: newProduct.code || null,
      name: newProduct.name,
      description: newProduct.description || null,
      price: Number(newProduct.price) || 0,
      originalPrice: newProduct.originalPrice ? Number(newProduct.originalPrice) : null,
      stock: Number(newProduct.stock) || 0,
      qty: Number(newProduct.qty) || Number(newProduct.stock) || 0,
      category: newProduct.category || 'DECO',
      subcategory: newProduct.subcategory || null,
      brand: newProduct.brand || null,
      color: newProduct.color || null,
      size: newProduct.size || null,
      supplier: newProduct.supplier || null,
      image: newProduct.image || '/images/bazar_cutlery.jpg',
      images: Array.isArray(newProduct.images) ? newProduct.images : [newProduct.image || '/images/bazar_cutlery.jpg'],
      isPromotion: Boolean(newProduct.isPromotion)
    });
    if (supaErr) {
      console.warn('Advertencia al insertar en Supabase:', supaErr.message);
      if (process.env.VERCEL) {
        return NextResponse.json(
          { error: `No se pudo guardar en Supabase (${supaErr.message}). Revisá SUPABASE_SERVICE_ROLE_KEY.` },
          { status: 500 }
        );
      }
    }
    
    // 2. Guardar en caché y archivo local
    products.unshift(newProduct);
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
      const updatedItem = { ...products[index], ...body };
      products[index] = updatedItem;

      // 1. Actualizar en Supabase permanente
      const { error: supaErr } = await supabaseAdmin.from('products').update({
        code: updatedItem.code || null,
        name: updatedItem.name,
        description: updatedItem.description || null,
        price: Number(updatedItem.price) || 0,
        originalPrice: updatedItem.originalPrice ? Number(updatedItem.originalPrice) : null,
        stock: Number(updatedItem.stock) || 0,
        qty: Number(updatedItem.qty) || Number(updatedItem.stock) || 0,
        category: updatedItem.category || 'DECO',
        subcategory: updatedItem.subcategory || null,
        brand: updatedItem.brand || null,
        color: updatedItem.color || null,
        size: updatedItem.size || null,
        supplier: updatedItem.supplier || null,
        image: updatedItem.image || '/images/bazar_cutlery.jpg',
        images: Array.isArray(updatedItem.images) ? updatedItem.images : [updatedItem.image || '/images/bazar_cutlery.jpg'],
        isPromotion: Boolean(updatedItem.isPromotion)
      }).eq('id', updatedItem.id);
      if (supaErr) {
        console.warn('Advertencia al actualizar en Supabase:', supaErr.message);
        if (process.env.VERCEL) {
          return NextResponse.json(
            { error: `No se pudo actualizar en Supabase (${supaErr.message}). Revisá SUPABASE_SERVICE_ROLE_KEY.` },
            { status: 500 }
          );
        }
      }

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

    // 1. Eliminar de Supabase permanente
    const { error: supaErr } = await supabaseAdmin.from('products').delete().eq('id', id);
    if (supaErr) {
      console.warn('Advertencia al eliminar en Supabase:', supaErr.message);
      if (process.env.VERCEL) {
        return NextResponse.json(
          { error: `No se pudo eliminar en Supabase (${supaErr.message}). Revisá SUPABASE_SERVICE_ROLE_KEY.` },
          { status: 500 }
        );
      }
    }

    let products = await getProductsData();
    products = products.filter((p: any) => String(p.id) !== String(id));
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
