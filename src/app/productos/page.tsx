"use client";

import { useState, useEffect, Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import ProductCard, { Product } from '../components/ProductCard';
import { STORE_CATEGORIES, CATEGORIES_META, StoreCategory, norm } from '@/lib/categories';

function ProductosContent() {
  const searchParams = useSearchParams();
  
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedCategory, setSelectedCategory] = useState<string>('Todos');
  const [searchQuery, setSearchQuery] = useState<string>('');

  // Sincronizar categoría y búsqueda inicial desde los parámetros de la URL (?cat=COCINA / ?q=...)
  useEffect(() => {
    const catFromUrl = searchParams.get('cat');
    if (catFromUrl) {
      const decodedCat = decodeURIComponent(catFromUrl).trim();
      const matched = STORE_CATEGORIES.find(c => norm(c) === norm(decodedCat));
      if (matched) {
        setSelectedCategory(matched);
      } else if (norm(decodedCat) === norm('Todos')) {
        setSelectedCategory('Todos');
      } else if (norm(decodedCat) === norm('SALE') || norm(decodedCat) === norm('OFERTAS')) {
        setSelectedCategory('SALE');
      } else {
        setSelectedCategory(decodedCat);
      }
    } else {
      setSelectedCategory('Todos');
    }

    const qFromUrl = searchParams.get('q');
    if (qFromUrl) {
      setSearchQuery(decodeURIComponent(qFromUrl));
    }
  }, [searchParams]);

  useEffect(() => {
    fetch(`/api/products?t=${Date.now()}`, { cache: 'no-store' })
      .then(res => res.json())
      .then(data => {
        setProducts(data);
        setLoading(false);
      })
      .catch(() => {
        setLoading(false);
      });
  }, []);

  const handleSelectCategory = (cat: string) => {
    setSelectedCategory(cat);
    if (typeof window !== 'undefined') {
      if (cat === 'Todos') {
        const url = searchQuery ? `/productos?q=${encodeURIComponent(searchQuery)}` : '/productos';
        window.history.replaceState(null, '', url);
      } else {
        const queryPart = searchQuery ? `&q=${encodeURIComponent(searchQuery)}` : '';
        window.history.replaceState(null, '', `/productos?cat=${encodeURIComponent(cat)}${queryPart}`);
      }
    }
  };

  const dynamicCategories: string[] = ['Todos', 'SALE', ...STORE_CATEGORIES];

  const filteredProducts = products.filter(product => {
    let matchesCat = false;
    if (selectedCategory === 'Todos') {
      matchesCat = true;
    } else if (selectedCategory === 'SALE') {
      matchesCat = Boolean(product.isPromotion || (product.originalPrice && product.originalPrice > product.price));
    } else {
      matchesCat = norm(product.category) === norm(selectedCategory);
    }

    const query = searchQuery.toLowerCase().trim();
    const matchesSearch = query === '' || 
      product.name.toLowerCase().includes(query) ||
      (product.code && product.code.toLowerCase().includes(query)) ||
      (product.brand && product.brand.toLowerCase().includes(query)) ||
      (product.color && product.color.toLowerCase().includes(query)) ||
      (product.description && product.description.toLowerCase().includes(query));
    return matchesCat && matchesSearch;
  });

  return (
    <div className="catalog-page container">
      {/* Header */}
      <div className="catalog-hero-header">
        <span className="section-eyebrow">CATÁLOGO EN LÍNEA</span>
        <h1 className="catalog-main-title">
          {selectedCategory === 'Todos' 
            ? 'Artículos Disponibles' 
            : selectedCategory === 'SALE' 
            ? 'Artículos en SALE' 
            : `Colección ${selectedCategory}`}
        </h1>
        <p className="catalog-subtitle">
          Buscá por nombre, código de artículo o marca. Todos los precios están expresados en pesos argentinos.
        </p>

        {/* Buscador */}
        <div className="catalog-search-wrapper">
          <div className="catalog-search-box">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <circle cx="11" cy="11" r="8"></circle>
              <line x1="21" y1="21" x2="16.65" y2="16.65"></line>
            </svg>
            <input 
              type="text" 
              placeholder="Buscar por nombre, código, marca, color..." 
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="catalog-search-input"
            />
            {searchQuery && (
              <button 
                type="button" 
                onClick={() => setSearchQuery('')}
                className="clear-search-btn"
                aria-label="Limpiar búsqueda"
              >
                ✕
              </button>
            )}
          </div>
        </div>

        {/* Categorías dinámicas */}
        <div className="catalog-filters-scroll" role="tablist">
          {dynamicCategories.filter(cat => {
            if (cat === 'Todos') return true;
            if (cat === 'SALE') return products.some(p => p.isPromotion || (p.originalPrice && p.originalPrice > p.price));
            return products.some(p => norm(p.category) === norm(cat));
          }).map(cat => {
            const isActive = norm(selectedCategory) === norm(cat);
            const isSale = cat === 'SALE';
            const count = cat === 'Todos' 
              ? products.length 
              : cat === 'SALE'
              ? products.filter(p => p.isPromotion || (p.originalPrice && p.originalPrice > p.price)).length
              : products.filter(p => norm(p.category) === norm(cat)).length;

            return (
              <button 
                key={cat}
                type="button"
                className={`filter-pill ${isActive ? 'active' : ''} ${isSale ? 'filter-sale-pill' : ''}`}
                onClick={() => handleSelectCategory(cat)}
              >
                <span>{cat}</span>
                <span className="cat-pill-count">({count})</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Grid */}
      {loading ? (
        <div className="catalog-loading">
          <div className="spinner-warm"></div>
          <p>Cargando artículos...</p>
        </div>
      ) : filteredProducts.length === 0 ? (
        <div className="catalog-empty">
          <div className="empty-icon-wrap" style={{ display: 'flex', justifyContent: 'center', marginBottom: '14px' }}>
            <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" style={{ opacity: 0.5 }}>
              <circle cx="11" cy="11" r="8"></circle>
              <line x1="21" y1="21" x2="16.65" y2="16.65"></line>
            </svg>
          </div>
          <h3>No se encontraron artículos en {selectedCategory}</h3>
          <p>Probá buscando con otra palabra o seleccioná otra categoría.</p>
          <button 
            type="button" 
            className="btn-secondary"
            onClick={() => { handleSelectCategory('Todos'); setSearchQuery(''); }}
          >
            Ver todos los artículos
          </button>
        </div>
      ) : (
        <>
          <div className="catalog-results-bar">
            <span>Mostrando {filteredProducts.length} {filteredProducts.length === 1 ? 'artículo' : 'artículos'}</span>
            {selectedCategory !== 'Todos' && (
              <button 
                type="button" 
                onClick={() => handleSelectCategory('Todos')} 
                className="clear-filter-link"
              >
                ✕ Quitar filtro &quot;{selectedCategory}&quot;
              </button>
            )}
          </div>
          <div className="products-grid">
            {filteredProducts.map(product => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        </>
      )}

      {/* WhatsApp Banner */}
      <div className="concierge-banner">
        <div className="concierge-text">
          <span className="concierge-badge">PEDIDOS & CONSULTAS</span>
          <h3>¿Querés consultar disponibilidad o hacer un pedido?</h3>
          <p>Escribinos por WhatsApp con el código o nombre del producto y te respondemos a la brevedad.</p>
        </div>
        <a 
          href="https://wa.me/5493472498510?text=Hola%20Casa%20Mucho%20M%C3%A1s%2C%20quisiera%20consultar%20por%20un%20art%C3%ADculo" 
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

export default function ProductosPage() {
  return (
    <Suspense fallback={
      <div className="catalog-loading container" style={{ padding: '60px 0', textAlign: 'center' }}>
        <div className="spinner-warm"></div>
        <p>Cargando catálogo...</p>
      </div>
    }>
      <ProductosContent />
    </Suspense>
  );
}
