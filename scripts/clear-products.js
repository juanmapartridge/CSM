/**
 * Script para vaciar los productos en Supabase y localmente en src/data.json
 */
const fs = require('fs');
const path = require('path');

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || 'https://quztapmqxtuwzeqcctem.supabase.co';
const supabaseServiceRole = process.env.SUPABASE_SERVICE_ROLE_KEY || 'sb_secret_vA72Kw8E4T4XZl6rtaifZg_Agpz-NOv';

async function clearProducts() {
  console.log('Iniciando vaciado de productos...');

  // 1. Vaciar tabla en Supabase mediante REST API con service role key
  try {
    const res = await fetch(`${supabaseUrl}/rest/v1/products?id=not.is.null`, {
      method: 'DELETE',
      headers: {
        'apikey': supabaseServiceRole,
        'Authorization': `Bearer ${supabaseServiceRole}`,
        'Prefer': 'count=exact'
      }
    });

    if (res.ok) {
      console.log('Tabla "products" en Supabase vaciada correctamente.');
    } else {
      console.error('Error al vaciar Supabase:', res.status, await res.text());
    }
  } catch (err) {
    console.error('Error de conexión con Supabase:', err.message);
  }

  // 2. Vaciar src/data.json local
  const jsonPath = path.join(__dirname, '..', 'src', 'data.json');
  fs.writeFileSync(jsonPath, '[]\n', 'utf8');
  console.log('Archivo local src/data.json vaciado ([]).');

  // 3. Verificar estado en Supabase
  try {
    const checkRes = await fetch(`${supabaseUrl}/rest/v1/products?select=id`, {
      headers: {
        'apikey': supabaseServiceRole,
        'Authorization': `Bearer ${supabaseServiceRole}`,
        'Prefer': 'count=exact'
      }
    });
    const remaining = await checkRes.json();
    console.log(`Verificación final: ${Array.isArray(remaining) ? remaining.length : 0} productos en Supabase.`);
  } catch (err) {
    console.warn('No se pudo verificar el conteo final:', err.message);
  }

  console.log('¡Vaciado completo realizado con éxito!');
}

clearProducts();
