import { NextResponse } from 'next/server';
import fs from 'fs/promises';
import fsSync from 'fs';
import path from 'path';
import { isAuthenticatedServer } from '@/lib/auth';
import { supabaseAdmin } from '@/lib/supabase';

function getUploadsDir(): string {
  const csmPublic = path.join(process.cwd(), 'CSM', 'public');
  if (fsSync.existsSync(csmPublic)) {
    return path.join(csmPublic, 'uploads');
  }
  return path.join(process.cwd(), 'public', 'uploads');
}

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
      const originalName = file.name || `foto_${i + 1}.jpg`;
      const cleanName = originalName.replace(/[^a-zA-Z0-9.-]/g, '_');
      const filename = `${Date.now()}_${i}_${cleanName}`;
      const mimeType = file.type || 'image/jpeg';

      // 1. Prioridad: Subida permanente a Supabase Storage (csm-photos)
      let supabaseUploaded = false;
      let supabaseErrorMsg = '';
      try {
        const { data: uploadData, error: uploadErr } = await supabaseAdmin.storage
          .from('csm-photos')
          .upload(filename, buffer, {
            contentType: mimeType,
            upsert: true,
          });

        if (!uploadErr && uploadData) {
          const { data: urlData } = supabaseAdmin.storage
            .from('csm-photos')
            .getPublicUrl(filename);

          if (urlData?.publicUrl) {
            uploadedUrls.push(urlData.publicUrl);
            supabaseUploaded = true;
          }
        } else if (uploadErr) {
          supabaseErrorMsg = uploadErr.message;
          console.warn('Error al subir a Supabase Storage:', uploadErr.message);
        }
      } catch (supaErr: any) {
        supabaseErrorMsg = supaErr?.message || 'Error de conexión con Supabase';
        console.warn('Error al subir a Supabase, intentando fallback:', supaErr);
      }

      if (supabaseUploaded) continue;

      if (process.env.VERCEL) {
        return NextResponse.json(
          { error: `No se pudo guardar la foto en Supabase Storage (${supabaseErrorMsg || 'revisar SUPABASE_SERVICE_ROLE_KEY'}).` },
          { status: 500 }
        );
      }

      // 2. Fallback: Guardar en disco local si Supabase no estuviera disponible
      try {
        const uploadsDir = getUploadsDir();
        await fs.mkdir(uploadsDir, { recursive: true });
        const filePath = path.join(uploadsDir, filename);

        await fs.writeFile(filePath, buffer);
        uploadedUrls.push(`/uploads/${filename}`);
      } catch (diskError) {
        // En serverless fallback a Data URI base64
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
