import fs from 'fs/promises';
import path from 'path';
import ProductCard from '../components/ProductCard';

async function getProducts() {
  const filePath = path.join(process.cwd(), 'src/data.json');
  const jsonData = await fs.readFile(filePath, 'utf-8');
  return JSON.parse(jsonData);
}

export default async function OfertasPage() {
  const products = await getProducts();
  const promotions = products.filter((p: any) => p.isPromotion);

  return (
    <div className="catalog-page container">
      {/* Editorial Header */}
      <div className="catalog-hero-header">
        <span className="section-eyebrow" style={{ color: 'var(--wine)' }}>SELECCIÓN TEMPORAL</span>
        <h1 className="catalog-main-title">Piezas con Oportunidad Exclusiva</h1>
        <p className="catalog-subtitle">
          Ediciones de lotes limitados y vajilla selecta con precios preferenciales por tiempo limitado.
          Todas las piezas conservan la misma calidad y acabado artesanal.
        </p>

        <div className="promo-highlight-banner">
          <span className="promo-badge-tag">HASTA 25% OFF</span>
          <span>Aprovecha cuotas sin interés en todas las compras de esta selección.</span>
        </div>
      </div>

      {/* Grid */}
      <div className="products-grid">
        {promotions.map((product: any) => (
          <ProductCard key={product.id} product={product} />
        ))}
      </div>
    </div>
  );
}
