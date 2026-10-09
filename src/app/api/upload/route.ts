import { NextResponse } from 'next/server';
import fs from 'fs/promises';
import path from 'path';
import { isAuthenticatedServer } from '@/lib/auth';

export async function POST(request: Request) {
  const isAuth = await isAuthenticatedServer();
  if (!isAuth) {
    return NextResponse.json({ error: 'No autorizado. Iniciá sesión como administrador.' }, { status: 401 });
  }

  try {
    const formData = await request.formData();
    const file = formData.get('file') as File | null;

    if (!file) {
      return NextResponse.json({ error: 'No se envió ningún archivo' }, { status: 400 });
    }

    const bytes = await file.arrayBuffer();
    const buffer = Buffer.from(bytes);

    // Intentar guardar en disco local (útil para desarrollo en tu PC)
    try {
      const uploadsDir = path.join(process.cwd(), 'public', 'uploads');
      await fs.mkdir(uploadsDir, { recursive: true });

      const originalName = file.name || 'foto.jpg';
      const cleanName = originalName.replace(/[^a-zA-Z0-9.-]/g, '_');
      const filename = `${Date.now()}-${cleanName}`;
      const filePath = path.join(uploadsDir, filename);

      await fs.writeFile(filePath, buffer);

      return NextResponse.json({ 
        success: true, 
        url: `/uploads/${filename}` 
      });
    } catch (diskError) {
      // En Vercel / serverless el sistema de archivos es de solo lectura.
      // Convertimos la imagen a Base64 Data URI de alta calidad que se guarda directo con el producto.
      const mimeType = file.type || 'image/jpeg';
      const base64Data = buffer.toString('base64');
      const dataUri = `data:${mimeType};base64,${base64Data}`;

      return NextResponse.json({ 
        success: true, 
        url: dataUri 
      });
    }
  } catch (error) {
    console.error('Error al procesar archivo:', error);
    return NextResponse.json({ error: 'Error al procesar el archivo de imagen' }, { status: 500 });
  }
}
