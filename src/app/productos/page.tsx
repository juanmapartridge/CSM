"use client";

import { useState, useEffect } from 'react';
import ProductCard, { Product } from '../components/ProductCard';
import { STORE_CATEGORIES } from '@/lib/categories';

export default function ProductosPage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedCategory, setSelectedCategory] = useState<string>('Todos');
  const [searchQuery, setSearchQuery] = useState<string>('');

  useEffect(() => {
    fetch('/api/products')
      .then(res => res.json())
      .then(data => {
        setProducts(data);
        setLoading(false);
      })
      .catch(() => {
        setLoading(false);
      });
  }, []);

  // Categorías dinámicas reales obtenidas del catálogo
  const dynamicCategories: string[] = ['Todos', ...STORE_CATEGORIES];

  const filteredProducts = products.filter(product => {
    const matchesCat = selectedCategory === 'Todos' || product.category === selectedCategory;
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
        <h1 className="catalog-main-title">Artículos Disponibles</h1>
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
        {dynamicCategories.length > 1 && (
          <div className="catalog-filters-scroll" role="tablist">
            {dynamicCategories.map(cat => (
              <button 
                key={cat}
                type="button"
                className={`filter-pill ${selectedCategory === cat ? 'active' : ''}`}
                onClick={() => setSelectedCategory(cat)}
              >
                {cat} {cat === 'Todos' ? `(${products.length})` : ''}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Grid */}
      {loading ? (
        <div className="catalog-loading">
          <div className="spinner-warm"></div>
          <p>Cargando artículos...</p>
        </div>
      ) : filteredProducts.length === 0 ? (
        <div className="catalog-empty">
          <span className="empty-icon">🔍</span>
          <h3>No se encontraron artículos</h3>
          <p>Probá buscando con otra palabra o seleccioná otra categoría.</p>
          <button 
            type="button" 
            className="btn-secondary"
            onClick={() => { setSelectedCategory('Todos'); setSearchQuery(''); }}
          >
            Ver todos los artículos
          </button>
        </div>
      ) : (
        <div className="products-grid">
          {filteredProducts.map(product => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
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
