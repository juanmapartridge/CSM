import { NextResponse } from 'next/server';
import { validatePassword, createSessionToken, isAuthenticatedServer } from '@/lib/auth';

// GET: Verifica si la sesión actual del administrador sigue activa
export async function GET() {
  const isAuth = await isAuthenticatedServer();
  return NextResponse.json({ authenticated: isAuth });
}

// POST: Inicia sesión validando la contraseña contra process.env.ADMIN_PASSWORD
export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { password } = body;

    if (!password || !validatePassword(password)) {
      return NextResponse.json(
        { error: 'Contraseña incorrecta. Por favor verificá los datos ingresados.' },
        { status: 401 }
      );
    }

    const token = createSessionToken();
    const response = NextResponse.json({ 
      success: true, 
      message: 'Autenticación exitosa' 
    });

    // Guardar token en cookie segura HttpOnly
    response.cookies.set('csm_admin_token', token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      maxAge: 7 * 24 * 60 * 60, // 7 días
      path: '/'
    });

    return response;
  } catch (error) {
    return NextResponse.json(
      { error: 'Error al procesar la solicitud de autenticación' },
      { status: 500 }
    );
  }
}

// DELETE: Cierra la sesión eliminando la cookie
export async function DELETE() {
  const response = NextResponse.json({ success: true, message: 'Sesión cerrada' });
  response.cookies.set('csm_admin_token', '', {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    maxAge: 0,
    path: '/'
  });
  return response;
}
