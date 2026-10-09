import fs from 'fs/promises';
import path from 'path';
import Link from 'next/link';
import ProductCard from '../components/ProductCard';

export const dynamic = 'force-dynamic';

async function getProducts() {
  const filePath = path.join(process.cwd(), 'src/data.json');
  const jsonData = await fs.readFile(filePath, 'utf-8');
  return JSON.parse(jsonData);
}

export default async function OfertasPage() {
  const products = await getProducts();
  const promotions = products.filter((p: any) => p.isPromotion || (p.originalPrice && p.originalPrice > p.price));

  return (
    <div className="catalog-page container">
      {/* Header */}
      <div className="catalog-hero-header">
        <span className="section-eyebrow promo-eyebrow">PRECIOS ESPECIALES</span>
        <h1 className="catalog-main-title">Artículos en Oferta</h1>
        <p className="catalog-subtitle">
          Selección de productos con precio rebajado o descuento por tiempo limitado.
        </p>

        <div className="promo-highlight-banner">
          <div className="promo-banner-badge">
            <span className="badge-flame">✦</span>
            <span>OPORTUNIDADES</span>
          </div>
          <p className="promo-banner-desc">
            Consultá disponibilidad por WhatsApp para asegurar tu reserva en tienda.
          </p>
        </div>
      </div>

      {/* Grid */}
      {promotions.length === 0 ? (
        <div className="catalog-empty">
          <span className="empty-icon">🏷️</span>
          <h3>No hay ofertas activas en este momento</h3>
          <p>Visita nuestro catálogo completo para descubrir todos los artículos disponibles.</p>
          <Link href="/productos" className="btn-primary">
            Ver Catálogo Completo
          </Link>
        </div>
      ) : (
        <div className="products-grid">
          {promotions.map((product: any) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      )}

      {/* WhatsApp Help Banner */}
      <div className="concierge-banner">
        <div className="concierge-text">
          <span className="concierge-badge">CONSULTAS DIRECTAS</span>
          <h3>¿Consultas sobre stock de ofertas?</h3>
          <p>Escribinos por WhatsApp y te confirmamos disponibilidad antes de que se agoten.</p>
        </div>
        <a 
          href="https://wa.me/5493472498510?text=Hola%20Casa%20Mucho%20M%C3%A1s%2C%20quisiera%20consultar%20por%20los%20art%C3%ADculos%20en%20oferta" 
          target="_blank" 
          rel="noopener noreferrer" 
          className="btn-primary"
        >
          Consultar por WhatsApp
        </a>
      </div>
    </div>
  );
}
