import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

// Rutas protegidas — solo admin autenticado
const PROTECTED_ROUTES = ['/autogestion'];

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  const isProtected = PROTECTED_ROUTES.some(
    (route) => pathname === route || pathname.startsWith(route + '/')
  );

  if (!isProtected) return NextResponse.next();

  // Verificar si tiene cookie de sesión
  const token = request.cookies.get('csm_admin_token')?.value;

  if (!token) {
    // Sin sesión → redirigir al login en /admin
    const loginUrl = request.nextUrl.clone();
    loginUrl.pathname = '/admin';
    return NextResponse.redirect(loginUrl);
  }

  return NextResponse.next();
}

export const config = {
  matcher: ['/autogestion/:path*'],
};
