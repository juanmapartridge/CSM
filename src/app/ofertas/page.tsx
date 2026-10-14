import Link from 'next/link';
import ProductCard from '../components/ProductCard';
import { getProductsData } from '@/lib/dataStorage';

export const dynamic = 'force-dynamic';

export const metadata = {
  title: 'SALE | Casa Mucho Más',
  description: 'Descubrí los artículos en SALE de Casa Mucho Más. Precios rebajados y oportunidades en bazar y deco.',
};

export default async function OfertasPage() {
  const products = await getProductsData();
  const promotions = products.filter((p: any) => p.isPromotion || (p.originalPrice && p.originalPrice > p.price));

  return (
    <div className="catalog-page container">
      {/* Header */}
      <div className="catalog-hero-header">
        <span className="section-eyebrow promo-eyebrow">OPORTUNIDADES DE TEMPORADA</span>
        <h1 className="catalog-main-title sale-main-title">SALE</h1>
        <p className="catalog-subtitle">
          Selección de artículos con precios rebajados y descuentos exclusivos por tiempo limitado.
        </p>

        <div className="promo-highlight-banner">
          <div className="promo-banner-badge">
            <span>SALE EXCLUSIVO</span>
          </div>
          <p className="promo-banner-desc">
            Aprovechá los mejores precios en bazar, textil y aromas. Consultá stock por WhatsApp para reservar tu compra.
          </p>
        </div>
      </div>

      {/* Grid */}
      {promotions.length === 0 ? (
        <div className="catalog-empty">
          <div className="empty-icon-wrap" style={{ display: 'flex', justifyContent: 'center', marginBottom: '14px' }}>
            <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" style={{ opacity: 0.5 }}>
              <path d="M20.59 13.41l-7.17 7.17a2 2 0 0 1-2.83 0L2 12V2h10l8.59 8.59a2 2 0 0 1 0 2.82z"></path>
              <line x1="7" y1="7" x2="7.01" y2="7"></line>
            </svg>
          </div>
          <h3>No hay artículos en SALE en este momento</h3>
          <p>Visitá nuestro catálogo completo para descubrir todos los artículos disponibles de la tienda.</p>
          <Link href="/productos" className="btn-primary">
            Ver Catálogo Completo
          </Link>
        </div>
      ) : (
        <>
          <div className="catalog-results-bar">
            <span>Mostrando {promotions.length} {promotions.length === 1 ? 'artículo en SALE' : 'artículos en SALE'}</span>
            <Link href="/productos" className="clear-filter-link">
              Ver Catálogo Completo →
            </Link>
          </div>
          <div className="products-grid">
            {promotions.map((product: any) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        </>
      )}

      {/* WhatsApp Help Banner */}
      <div className="concierge-banner">
        <div className="concierge-text">
          <span className="concierge-badge">CONSULTAS DIRECTAS</span>
          <h3>¿Consultas sobre stock del SALE?</h3>
          <p>Escribinos por WhatsApp con el código del producto y te confirmamos disponibilidad antes de que se agoten.</p>
        </div>
        <a 
          href="https://wa.me/5493472498510?text=Hola%20Casa%20Mucho%20M%C3%A1s%2C%20quisiera%20consultar%20por%20los%20art%C3%ADculos%20en%20SALE" 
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
