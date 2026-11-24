const fs = require('fs');
const path = require('path');

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || 'https://quztapmqxtuwzeqcctem.supabase.co';
const supabaseServiceRole = process.env.SUPABASE_SERVICE_ROLE_KEY || 'sb_secret_vA72Kw8E4T4XZl6rtaifZg_Agpz-NOv';

async function loadNavidadProducts() {
  console.log('--- Iniciando carga exclusiva de productos NAVIDAD ---');

  const backupFilePath = 'c:/Users/Admin/Desktop/backup_2026-11-24.json';
  if (!fs.existsSync(backupFilePath)) {
    console.error('No se encontró el archivo de backup en:', backupFilePath);
    process.exit(1);
  }

  const rawData = JSON.parse(fs.readFileSync(backupFilePath, 'utf8'));
  const allStock = rawData.stock || [];
  console.log(`Leídos ${allStock.length} artículos totales del backup.`);

  // Filtrar exclusivamente los que tengan categoría NAVIDAD
  const navidadRaw = allStock.filter(item => {
    const cat = String(item.category || '').toUpperCase().trim();
    return cat === 'NAVIDAD';
  });

  console.log(`Se identificaron ${navidadRaw.length} productos con categoría NAVIDAD.`);

  if (navidadRaw.length === 0) {
    console.error('No se encontraron productos con categoría NAVIDAD.');
    process.exit(1);
  }

  // Normalizar los productos
  const normalizedProducts = navidadRaw.map((p, idx) => {
    const code = p.code ? String(p.code).trim() : '';
    const id = code || (p.id ? String(p.id) : `csm-navidad-${idx + 1}`);
    const name = p.name ? String(p.name).trim() : 'Artículo sin nombre';
    const subcategory = p.subcategory ? String(p.subcategory).trim() : null;
    const brand = p.brand ? String(p.brand).trim() : null;
    const color = p.color ? String(p.color).trim() : null;
    const size = p.size ? String(p.size).trim() : null;
    const supplier = p.supplier ? String(p.supplier).trim() : null;
    const stock = typeof p.qty !== 'undefined' ? Number(p.qty) : (Number(p.stock) || 0);
    const price = Number(p.price) || 0;
    const originalPrice = p.originalPrice ? Number(p.originalPrice) : null;
    const description = p.description ? String(p.description) : 'Colección Especial Fiestas & Navidad';
    const image = p.image || '/images/bazar_vase.jpg';
    const images = Array.isArray(p.images) && p.images.length > 0 ? p.images : [image];

    return {
      id,
      code: code || null,
      name,
      description,
      price,
      originalPrice,
      stock,
      qty: stock,
      category: 'NAVIDAD',
      subcategory,
      brand,
      color,
      size,
      supplier,
      image,
      images,
      isPromotion: Boolean(p.isPromotion)
    };
  });

  // 1. Limpiar completamente la tabla products en Supabase
  console.log('Vaciando tabla "products" en Supabase para asegurar que solo quede NAVIDAD...');
  const deleteRes = await fetch(`${supabaseUrl}/rest/v1/products?id=not.is.null`, {
    method: 'DELETE',
    headers: {
      'apikey': supabaseServiceRole,
      'Authorization': `Bearer ${supabaseServiceRole}`
    }
  });

  if (!deleteRes.ok) {
    console.warn('Aviso al limpiar Supabase:', deleteRes.status, await deleteRes.text());
  } else {
    console.log('Tabla Supabase vaciada con éxito.');
  }

  // 2. Insertar los productos de NAVIDAD en Supabase
  console.log('Insertando los productos de NAVIDAD en Supabase...');
  const insertRes = await fetch(`${supabaseUrl}/rest/v1/products`, {
    method: 'POST',
    headers: {
      'apikey': supabaseServiceRole,
      'Authorization': `Bearer ${supabaseServiceRole}`,
      'Content-Type': 'application/json',
      'Prefer': 'return=minimal'
    },
    body: JSON.stringify(normalizedProducts)
  });

  if (!insertRes.ok) {
    console.error('Error al insertar en Supabase:', insertRes.status, await insertRes.text());
  } else {
    console.log('Productos subidos exitosamente a Supabase.');
  }

  // 3. Guardar en src/data.json local
  const jsonPath = path.join(__dirname, '..', 'src', 'data.json');
  fs.writeFileSync(jsonPath, JSON.stringify(normalizedProducts, null, 2), 'utf8');
  console.log(`Archivo local src/data.json actualizado con ${normalizedProducts.length} productos.`);

  // 4. Verificación final de Supabase
  try {
    const checkRes = await fetch(`${supabaseUrl}/rest/v1/products?select=id,name,price,stock,category`, {
      headers: {
        'apikey': supabaseServiceRole,
        'Authorization': `Bearer ${supabaseServiceRole}`,
        'Prefer': 'count=exact'
      }
    });
    const finalProducts = await checkRes.json();
    console.log(`--- Verificación Final ---`);
    console.log(`Total productos en Supabase: ${finalProducts.length}`);
    console.log(`Categorías presentes: ${[...new Set(finalProducts.map(p => p.category))].join(', ')}`);
    console.log(`Listado cargado:`);
    finalProducts.forEach((p, i) => console.log(` ${i + 1}. [${p.id}] ${p.name} - $${p.price} (Stock: ${p.stock})`));
  } catch (err) {
    console.error('Error al verificar:', err.message);
  }

  console.log('--- Proceso completado exitosamente ---');
}

loadNavidadProducts();
