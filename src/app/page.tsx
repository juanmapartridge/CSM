import Link from 'next/link';
import Image from 'next/image';
import ProductCard from './components/ProductCard';
import { getProductsData } from '@/lib/dataStorage';
import { STORE_CATEGORIES, CATEGORIES_META, norm } from '@/lib/categories';

export const dynamic = 'force-dynamic';

export default async function Home() {
  const products = await getProductsData();
  const promotions = products.filter((p: any) => p.isPromotion || (p.originalPrice && p.originalPrice > p.price));

  // Contar productos por categoría
  const categoryCounts: Record<string, number> = {};
  STORE_CATEGORIES.forEach(cat => {
    categoryCounts[cat] = products.filter(p => norm(p.category) === norm(cat)).length;
  });

  return (
    <div className="home-page">
      {/* Hero Banner */}
      <section className="hero-banner-img-section">
        <div className="hero-banner-img-wrapper">
          <Image
            src="/images/casam_hero_banner.png"
            alt="CasaM — España 181, Local 02"
            fill
            priority
            style={{ objectFit: 'cover', objectPosition: 'center center' }}
            sizes="100vw"
          />
        </div>
        <div className="hero-banner-cta">
          <Link href="/productos" className="btn-primary hero-btn">
            <span>Ver Catálogo Completo</span>
            <span className="btn-arrow">→</span>
          </Link>
        </div>
      </section>

      {/* Dynamic Category Strip */}
      <section className="categories-strip-wrapper container">
        <div className="categories-strip" role="navigation" aria-label="Categorías de productos">
          <Link href="/productos" className="category-capsule active-capsule">
            <span className="capsule-icon">✦</span>
            <span className="capsule-label">Todos</span>
          </Link>
          {STORE_CATEGORIES.map((cat) => {
            const meta = CATEGORIES_META[cat];
            return (
              <Link 
                key={cat} 
                href={`/productos?cat=${encodeURIComponent(cat)}`} 
                className="category-capsule"
              >
                <span className="capsule-icon">{meta?.icon || '•'}</span>
                <span className="capsule-label">{cat}</span>
              </Link>
            );
          })}
        </div>
      </section>

      {/* Promociones / SALE Destacado */}
      {promotions.length > 0 && (
        <section className="section-featured container">
          <div className="section-header-editorial">
            <div>
              <span className="section-eyebrow promo-eyebrow">OPORTUNIDADES DE TEMPORADA</span>
              <h2 className="section-heading sale-heading-text">SALE</h2>
            </div>
            <Link href="/ofertas" className="link-editorial sale-link-editorial">
              <span>Ver todo el SALE ({promotions.length})</span>
              <span className="link-arrow">→</span>
            </Link>
          </div>
          
          <div className="products-grid">
            {promotions.slice(0, 8).map((product: any) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        </section>
      )}

      {/* Colecciones por Categoría Visual */}
      <section className="section-categories-visual container">
        <div className="section-header-editorial">
          <div>
            <span className="section-eyebrow">ESPACIOS DEL HOGAR</span>
            <h2 className="section-heading">Colecciones por Categoría</h2>
          </div>
          <Link href="/categorias" className="link-editorial">
            <span>Ver todas las categorías</span>
            <span className="link-arrow">→</span>
          </Link>
        </div>

        <div className="category-grid-home">
          {STORE_CATEGORIES.map((cat) => {
            const meta = CATEGORIES_META[cat];
            const count = categoryCounts[cat] || 0;

            return (
              <Link 
                key={cat}
                href={`/productos?cat=${encodeURIComponent(cat)}`}
                className="cat-card-home"
              >
                <div className="cat-card-home-img-wrap">
                  <Image
                    src={meta.image}
                    alt={cat}
                    fill
                    sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 16vw"
                    className="cat-card-home-img"
                  />
                  <div className="cat-card-home-overlay" />
                  <span className="cat-card-home-count">{count} art.</span>
                </div>
                <div className="cat-card-home-meta">
                  <span className="cat-card-home-icon">{meta.icon}</span>
                  <span className="cat-card-home-name">{cat}</span>
                </div>
              </Link>
            );
          })}
        </div>
      </section>

      {/* Catálogo Completo */}
      <section className="section-collection container">
        <div className="section-header-editorial">
          <div>
            <span className="section-eyebrow">CATÁLOGO DE BAZAR</span>
            <h2 className="section-heading">Todos los Artículos</h2>
          </div>
          <Link href="/productos" className="link-editorial">
            <span>Ir al buscador</span>
            <span className="link-arrow">→</span>
          </Link>
        </div>

        <div className="products-grid">
          {products.slice(0, 16).map((product: any) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>

        <div style={{ textAlign: 'center', marginTop: '36px' }}>
          <Link href="/productos" className="btn-primary" style={{ display: 'inline-flex', padding: '12px 28px' }}>
            <span>Explorar los {products.length} artículos del catálogo</span>
            <span style={{ marginLeft: '8px' }}>→</span>
          </Link>
        </div>
      </section>

      {/* WhatsApp Help Banner */}
      <section className="concierge-section container">
        <div className="concierge-banner">
          <div className="concierge-info">
            <span className="concierge-badge">ATENCIÓN PERSONALIZADA</span>
            <h3>¿Buscás algún artículo en especial o tenés dudas?</h3>
            <p>Escribinos por WhatsApp y te asesoramos al instante con stock, combinaciones y medios de entrega.</p>
          </div>
          <a 
            href="https://wa.me/5493472498510?text=Hola%20Casa%20Mucho%20M%C3%A1s%2C%20quisiera%20hacer%20una%20consulta%20por%20bazar" 
            target="_blank" 
            rel="noopener noreferrer" 
            className="btn-primary btn-concierge-wa"
          >
            <span>Escribir a la Vendedora</span>
          </a>
        </div>
      </section>
    </div>
  );
}
