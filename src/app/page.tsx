import fs from 'fs/promises';
import path from 'path';
import Link from 'next/link';
import ProductCard from './components/ProductCard';

async function getProducts() {
  const filePath = path.join(process.cwd(), 'src/data.json');
  const jsonData = await fs.readFile(filePath, 'utf-8');
  return JSON.parse(jsonData);
}

export default async function Home() {
  const products = await getProducts();
  const promotions = products.filter((p: any) => p.isPromotion);

  return (
    <div className="home-page">
      {/* Editorial Luxury Hero */}
      <section className="luxury-hero">
        <div className="hero-atmosphere-glow"></div>
        <div className="container hero-inner">
          <span className="hero-eyebrow">BAZAR DE AUTOR • CURADURÍA 2026</span>
          <h1 className="hero-title">
            El arte de habitar con <br />
            <span className="hero-title-italic">nobleza y serenidad</span>
          </h1>
          <p className="hero-lead">
            Una colección pensada para quienes aprecian la calidez de la cerámica artesanal, 
            el reflejo del lino y la poesía de los aromas botánicos en cada rincón del hogar.
          </p>
          
          <div className="hero-actions">
            <Link href="/productos" className="btn-primary">
              Descubrir Colección
            </Link>
            <Link href="/ofertas" className="btn-secondary">
              Ver Selección Destacada
            </Link>
          </div>

          {/* Pillars of Luxury */}
          <div className="hero-pillars">
            <div className="pillar-item">
              <span className="pillar-dot"></span>
              <div>
                <strong>Materiales Nobles</strong>
                <p>Gres mineral, madera maciza y lino orgánico</p>
              </div>
            </div>
            <div className="pillar-item">
              <span className="pillar-dot"></span>
              <div>
                <strong>Curaduría Exclusiva</strong>
                <p>Series limitadas y piezas con impronta de autor</p>
              </div>
            </div>
            <div className="pillar-item">
              <span className="pillar-dot"></span>
              <div>
                <strong>Empaque de Regalo</strong>
                <p>Presentación cuidada con aromas de la casa</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Category Pills Strip */}
      <section className="categories-strip container">
        <div className="category-capsule">
          <span className="capsule-icon">🍽️</span>
          <span>Mesa & Cocina Gourmet</span>
        </div>
        <div className="category-capsule">
          <span className="capsule-icon">🕯️</span>
          <span>Velas & Difusores Ámbar</span>
        </div>
        <div className="category-capsule">
          <span className="capsule-icon">🏺</span>
          <span>Cerámica & Jarrones</span>
        </div>
        <div className="category-capsule">
          <span className="capsule-icon">💡</span>
          <span>Iluminación Cálida</span>
        </div>
      </section>

      {/* Promociones / Curaduría Destacada */}
      {promotions.length > 0 && (
        <section className="section-featured container">
          <div className="section-header-editorial">
            <div>
              <span className="section-eyebrow">OPORTUNIDADES DE TEMPORADA</span>
              <h2 className="section-heading">Piezas Seleccionadas</h2>
            </div>
            <Link href="/ofertas" className="link-editorial">
              Ver todas las ofertas <span>→</span>
            </Link>
          </div>
          
          <div className="products-grid">
            {promotions.map((product: any) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        </section>
      )}

      {/* Editorial Quote & Moodboard Banner */}
      <section className="editorial-quote-banner">
        <div className="container quote-content">
          <span className="quote-badge">FILOSOFÍA CASA M</span>
          <blockquote className="quote-text">
            “Creemos en los objetos que guardan una historia: el peso de un plato cerámico en la mano, 
            la llama suave que transforma una estancia y la armonía de compartir una mesa hermosa.”
          </blockquote>
          <p className="quote-author">— Estudio Casa Mucho Más</p>
        </div>
      </section>

      {/* Todos los Productos */}
      <section className="section-collection container">
        <div className="section-header-editorial">
          <div>
            <span className="section-eyebrow">CATÁLOGO COMPLETO</span>
            <h2 className="section-heading">Objetos para el Hogar</h2>
          </div>
          <Link href="/productos" className="link-editorial">
            Ver catálogo completo <span>→</span>
          </Link>
        </div>

        <div className="products-grid">
          {products.map((product: any) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      </section>
    </div>
  );
}
