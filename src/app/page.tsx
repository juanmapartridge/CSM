import fs from 'fs/promises';
import path from 'path';
import Link from 'next/link';
import Image from 'next/image';
import ProductCard from './components/ProductCard';

export const dynamic = 'force-dynamic';

async function getProducts() {
  const filePath = path.join(process.cwd(), 'src/data.json');
  const jsonData = await fs.readFile(filePath, 'utf-8');
  return JSON.parse(jsonData);
}

export default async function Home() {
  const products = await getProducts();
  const promotions = products.filter((p: any) => p.isPromotion);

  // Dynamic categories from real stock data
  const dynamicCategories: string[] = Array.from(
    new Set(products.map((p: any) => p.category).filter(Boolean))
  );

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
            <span className="capsule-label">Todos</span>
          </Link>
          {["COCINA", "BAÑO", "DECO", "TEXTIL HOME", "AROMAS", "ALFOMBRAS"].map((cat) => (
            <Link 
              key={cat} 
              href={`/productos?cat=${encodeURIComponent(cat)}`} 
              className="category-capsule"
            >
              <span className="capsule-label">{cat}</span>
            </Link>
          ))}
        </div>
      </section>

      {/* Promociones / Destacados */}
      {promotions.length > 0 && (
        <section className="section-featured container">
          <div className="section-header-editorial">
            <div>
              <h2 className="section-heading">SALE</h2>
            </div>
            <Link href="/ofertas" className="link-editorial">
              <span>Ver todas las ofertas</span>
              <span className="link-arrow">→</span>
            </Link>
          </div>
          
          <div className="products-grid">
            {promotions.map((product: any) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        </section>
      )}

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
          {products.map((product: any) => (
            <ProductCard key={product.id} product={product} />
          ))}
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
