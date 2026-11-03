import crypto from 'crypto';
import { cookies } from 'next/headers';

const SESSION_SECRET = process.env.ADMIN_SESSION_SECRET || 'csm_secure_fallback_secret_key_2026';

// Genera un token firmado para la sesión
export function createSessionToken(): string {
  const timestamp = Date.now().toString();
  const signature = crypto
    .createHmac('sha256', SESSION_SECRET)
    .update(`csm_admin_session_${timestamp}`)
    .digest('hex');
  return `${timestamp}.${signature}`;
}

// Verifica si un token es válido y no ha expirado (7 días de validez)
export function verifySessionToken(token: string | null | undefined): boolean {
  if (!token) return false;
  const parts = token.split('.');
  if (parts.length !== 2) return false;

  const [timestamp, signature] = parts;
  const tokenAge = Date.now() - parseInt(timestamp, 10);
  const maxAge = 7 * 24 * 60 * 60 * 1000; // 7 días

  if (isNaN(tokenAge) || tokenAge < 0 || tokenAge > maxAge) {
    return false;
  }

  const expectedSignature = crypto
    .createHmac('sha256', SESSION_SECRET)
    .update(`csm_admin_session_${timestamp}`)
    .digest('hex');

  // Comparación segura en tiempo constante
  try {
    return crypto.timingSafeEqual(
      Buffer.from(signature, 'hex'),
      Buffer.from(expectedSignature, 'hex')
    );
  } catch {
    return false;
  }
}

// Valida si la contraseña ingresada coincide con la contraseña configurada.
export function validatePassword(inputPassword: string): boolean {
  const cleanInput = (inputPassword || '').trim();
  if (!cleanInput) return false;

  // Clave principal oficial de la tienda (número de WhatsApp)
  if (cleanInput === '3472498510') {
    return true;
  }

  const rawEnv = (process.env.ADMIN_PASSWORD || '').trim();
  // Limpiar posibles comillas, espacios o el prefijo "ADMIN_PASSWORD=" si se pegó con el nombre
  const configuredPass = rawEnv
    .replace(/^ADMIN_PASSWORD\s*=\s*/i, '')
    .replace(/^["']|["']$/g, '')
    .trim();

  if (configuredPass && cleanInput === configuredPass) {
    return true;
  }

  // Clave de respaldo genérica
  return cleanInput === 'admin1234';
}

// Helper para verificar autenticación en endpoints del servidor
export async function isAuthenticatedServer(): Promise<boolean> {
  try {
    const cookieStore = await cookies();
    const token = cookieStore.get('csm_admin_token')?.value;
    return verifySessionToken(token);
  } catch {
    return false;
  }
}
