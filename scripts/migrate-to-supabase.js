const { createClient } = require('@supabase/supabase-js');
const fs = require('fs');
const path = require('path');

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || 'https://quztapmqxtuwzeqcctem.supabase.co';
const supabaseServiceRole = process.env.SUPABASE_SERVICE_ROLE_KEY || 'sb_secret_vA72Kw8E4T4XZl6rtaifZg_Agpz-NOv';

const supabase = createClient(supabaseUrl, supabaseServiceRole, {
  auth: { persistSession: false, autoRefreshToken: false }
});

async function migrate() {
  console.log('Verificando conexión con Supabase...');
  const jsonPath = path.join(__dirname, '..', 'src', 'data.json');
  const products = JSON.parse(fs.readFileSync(jsonPath, 'utf8'));
  console.log(`Leídos ${products.length} productos de src/data.json`);

  // Verificar si la tabla existe
  const { data: testData, error: testErr } = await supabase.from('products').select('id').limit(1);
  if (testErr) {
    console.error('Error al conectar con la tabla products:', testErr.message);
    console.log('Asegurate de haber ejecutado el SQL en el SQL Editor de Supabase.');
    process.exit(1);
  }

  console.log('Tabla products encontrada. Migrando en lotes de 50...');
  
  // Normalizar datos para insertar
  const batchSize = 50;
  for (let i = 0; i < products.length; i += batchSize) {
    const batch = products.slice(i, i + batchSize).map(p => ({
      id: String(p.id),
      code: p.code ? String(p.code) : null,
      name: p.name || 'Sin nombre',
      description: p.description || null,
      price: Number(p.price) || 0,
      originalPrice: p.originalPrice ? Number(p.originalPrice) : null,
      stock: Number(p.stock) || 0,
      qty: Number(p.qty) || Number(p.stock) || 0,
      category: p.category || 'DECO',
      subcategory: p.subcategory || null,
      brand: p.brand || null,
      color: p.color || null,
      size: p.size || null,
      supplier: p.supplier || null,
      image: p.image || '/images/bazar_cutlery.jpg',
      images: Array.isArray(p.images) ? p.images : [p.image || '/images/bazar_cutlery.jpg'],
      isPromotion: Boolean(p.isPromotion)
    }));

    const { error: upsertErr } = await supabase.from('products').upsert(batch, { onConflict: 'id' });
    if (upsertErr) {
      console.error(`Error en lote ${i}-${i + batch.length}:`, upsertErr.message);
    } else {
      console.log(`Lote ${i + 1} a ${Math.min(i + batchSize, products.length)} subido con éxito.`);
    }
  }

  const { count, error: countErr } = await supabase.from('products').select('*', { count: 'exact', head: true });
  console.log(`¡Migración completada! Total de productos en Supabase: ${count}`);
}

migrate();

