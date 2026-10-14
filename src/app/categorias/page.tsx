import Link from 'next/link';
import Image from 'next/image';
import { STORE_CATEGORIES, CATEGORIES_META, norm } from '@/lib/categories';
import { getProductsData } from '@/lib/dataStorage';

export const dynamic = 'force-dynamic';

export const metadata = {
  title: 'Categorías | Casa Mucho Más',
  description: 'Explorá nuestras colecciones de bazar: Cocina, Baño, Deco, Textil Home, Aromas y Alfombras.',
};

export default async function CategoriasPage() {
  const products = await getProductsData();

  // Contar productos por categoría oficial
  const categoryCounts: Record<string, number> = {};
  STORE_CATEGORIES.forEach(cat => {
    categoryCounts[cat] = products.filter(p => norm(p.category) === norm(cat)).length;
  });

  return (
    <div className="catalog-page container">
      {/* Header editorial */}
      <div className="catalog-hero-header">
        <span className="section-eyebrow">ESPACIOS & AMBIENTES</span>
        <h1 className="catalog-main-title">Categorías de la Tienda</h1>
        <p className="catalog-subtitle">
          Explorá nuestras 6 colecciones pensadas para vestir cada rincón de tu hogar con calidez, diseño y armonía.
        </p>

        {/* Quick pills bar */}
        <div className="categories-strip" style={{ marginTop: '22px', justifyContent: 'center' }}>
          <Link href="/productos" className="category-capsule">
            <span className="capsule-icon">✦</span>
            <span className="capsule-label">Ver Todo ({products.length})</span>
          </Link>
          {STORE_CATEGORIES.map((cat) => {
            const meta = CATEGORIES_META[cat];
            return (
              <Link 
                key={cat} 
                href={`/productos?cat=${encodeURIComponent(cat)}`} 
                className="category-capsule"
              >
                <span className="capsule-icon">{meta.icon}</span>
                <span className="capsule-label">{cat} ({categoryCounts[cat] || 0})</span>
              </Link>
            );
          })}
        </div>
      </div>

      {/* Grid de tarjetas visuales de categorías */}
      <section className="categories-showcase-grid">
        {STORE_CATEGORIES.map((cat) => {
          const meta = CATEGORIES_META[cat];
          const count = categoryCounts[cat] || 0;

          return (
            <Link 
              key={cat}
              href={`/productos?cat=${encodeURIComponent(cat)}`}
              className="category-card-large"
            >
              <div className="cat-card-image-wrap">
                <Image
                  src={meta.image}
                  alt={`Categoría ${cat}`}
                  fill
                  sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                  className="cat-card-bg-img"
                />
                <div className="cat-card-gradient-overlay" />
                <span className="cat-card-count-badge">
                  {count} {count === 1 ? 'artículo' : 'artículos'}
                </span>
              </div>

              <div className="cat-card-content">
                <div className="cat-card-header-row">
                  <span className="cat-card-icon">{meta.icon}</span>
                  <span className="cat-card-tagline">{meta.tagline}</span>
                </div>
                <h2 className="cat-card-title">{meta.name}</h2>
                <p className="cat-card-description">{meta.description}</p>
                <div className="cat-card-cta">
                  <span>Explorar {cat}</span>
                  <span className="cta-arrow">→</span>
                </div>
              </div>
            </Link>
          );
        })}
      </section>

      {/* Concierge WhatsApp Help */}
      <div className="concierge-banner" style={{ marginTop: '50px' }}>
        <div className="concierge-text">
          <span className="concierge-badge">ASESORAMIENTO INTEGRAL</span>
          <h3>¿Buscás armar o renovar un ambiente completo?</h3>
          <p>Escribinos por WhatsApp y te enviamos combinaciones de vajilla, textiles y aromas recomendados para tu espacio.</p>
        </div>
        <a 
          href="https://wa.me/5493472498510?text=Hola%20Casa%20Mucho%20M%C3%A1s%2C%20quisiera%20asesoramiento%20por%20categor%C3%ADas" 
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
