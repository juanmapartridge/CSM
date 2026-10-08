import fs from 'fs/promises';
import path from 'path';
import Link from 'next/link';
import ProductCard from '../components/ProductCard';

async function getProducts() {
  const filePath = path.join(process.cwd(), 'src/data.json');
  const jsonData = await fs.readFile(filePath, 'utf-8');
  return JSON.parse(jsonData);
}

export default async function ProductosPage() {
  const products = await getProducts();

  return (
    <div className="catalog-page container">
      {/* Editorial Header */}
      <div className="catalog-hero-header">
        <span className="section-eyebrow">CATÁLOGO EXCLUSIVO</span>
        <h1 className="catalog-main-title">Colección de Bazar & Hogar</h1>
        <p className="catalog-subtitle">
          Cada una de nuestras piezas ha sido seleccionada por su calidez estética, durabilidad 
          y nobleza material. Diseños para acompañar tu mesa y tus espacios cotidianos.
        </p>

        <div className="catalog-filters-bar">
          <span className="filter-pill active">Todos ({products.length})</span>
          <span className="filter-pill">Mesa & Cocina</span>
          <span className="filter-pill">Aromas & Velas</span>
          <span className="filter-pill">Decoración</span>
          <span className="filter-pill">Iluminación</span>
        </div>
      </div>

      {/* Grid */}
      <div className="products-grid">
        {products.map((product: any) => (
          <ProductCard key={product.id} product={product} />
        ))}
      </div>

      {/* Concierge Help Banner */}
      <div className="concierge-banner">
        <div>
          <h3>¿Buscas asesoramiento para vestir tu mesa?</h3>
          <p>Te ayudamos a armar juegos a medida y composiciones personalizadas para tu comedor o evento.</p>
        </div>
        <Link href="https://wa.me/" target="_blank" className="btn-secondary">
          Consultar por WhatsApp
        </Link>
      </div>
    </div>
  );
}
