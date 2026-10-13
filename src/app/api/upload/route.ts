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
    // Soporte para múltiples archivos ("files") o un solo archivo ("file")
    const files = formData.getAll('files') as File[];
    const singleFile = formData.get('file') as File | null;

    const filesToProcess: File[] = [];
    if (files.length > 0) {
      filesToProcess.push(...files.slice(0, 3));
    } else if (singleFile) {
      filesToProcess.push(singleFile);
    }

    if (filesToProcess.length === 0) {
      return NextResponse.json({ error: 'No se envió ningún archivo de imagen' }, { status: 400 });
    }

    const uploadedUrls: string[] = [];

    for (let i = 0; i < filesToProcess.length; i++) {
      const file = filesToProcess[i];
      const bytes = await file.arrayBuffer();
      const buffer = Buffer.from(bytes);

      try {
        const uploadsDir = path.join(process.cwd(), 'public', 'uploads');
        await fs.mkdir(uploadsDir, { recursive: true });

        const originalName = file.name || `foto_${i + 1}.jpg`;
        const cleanName = originalName.replace(/[^a-zA-Z0-9.-]/g, '_');
        const filename = `${Date.now()}_${i}_${cleanName}`;
        const filePath = path.join(uploadsDir, filename);

        await fs.writeFile(filePath, buffer);
        uploadedUrls.push(`/uploads/${filename}`);
      } catch (diskError) {
        // En Vercel / serverless convertimos a Data URI base64
        const mimeType = file.type || 'image/jpeg';
        const base64Data = buffer.toString('base64');
        uploadedUrls.push(`data:${mimeType};base64,${base64Data}`);
      }
    }

    return NextResponse.json({ 
      success: true, 
      url: uploadedUrls[0],
      urls: uploadedUrls
    });
  } catch (error) {
    console.error('Error al procesar archivo:', error);
    return NextResponse.json({ error: 'Error al procesar el archivo de imagen' }, { status: 500 });
  }
}
