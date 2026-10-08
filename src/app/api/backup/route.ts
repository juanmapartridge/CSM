import { NextResponse } from 'next/server';
import fs from 'fs/promises';
import path from 'path';

const dataFilePath = path.join(process.cwd(), 'src/data.json');

// GET: Descargar backup de la base de datos
export async function GET() {
  try {
    const data = await fs.readFile(dataFilePath, 'utf8');
    return new NextResponse(data, {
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

// POST: Cargar backup completo desde un archivo JSON
export async function POST(request: Request) {
  try {
    const body = await request.json();
    
    // Body can be an array of products
    if (!Array.isArray(body)) {
      return NextResponse.json({ error: 'El formato debe ser un array de productos' }, { status: 400 });
    }

    // Validate minimum product structure
    const validatedProducts = body.map((p, idx) => ({
      id: p.id ? String(p.id) : (Date.now() + idx).toString(),
      name: p.name || 'Producto sin nombre',
      description: p.description || '',
      price: Number(p.price) || 0,
      originalPrice: p.originalPrice ? Number(p.originalPrice) : undefined,
      stock: Number(p.stock) || 0,
      image: p.image || '/images/product5.jpg',
      category: p.category || 'General',
      isPromotion: Boolean(p.isPromotion)
    }));

    await fs.writeFile(dataFilePath, JSON.stringify(validatedProducts, null, 2));
    return NextResponse.json({ success: true, count: validatedProducts.length, data: validatedProducts });
  } catch (error) {
    return NextResponse.json({ error: 'Error procesando el backup JSON' }, { status: 500 });
  }
}
