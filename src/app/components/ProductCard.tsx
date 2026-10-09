"use client";

import Image from 'next/image';
import { useState } from 'react';

export interface Product {
  id: string;
  code?: string;
  name: string;
  description?: string;
  price: number;
  originalPrice?: number;
  stock: number;
  qty?: number;
  image: string;
  category: string;
  subcategory?: string;
  brand?: string;
  color?: string;
  size?: string;
  supplier?: string;
  isPromotion?: boolean;
}

export default function ProductCard({ product }: { product: Product }) {
  const [added, setAdded] = useState(false);

  const stockCount = typeof product.qty !== 'undefined' ? product.qty : (product.stock ?? 0);
  const isAvailable = stockCount > 0;

  const handleAddToCart = () => {
    setAdded(true);
    if (typeof window !== 'undefined') {
      window.dispatchEvent(new CustomEvent('csm-add-to-cart', { detail: product }));
    }
    setTimeout(() => setAdded(false), 2200);
  };

  const discountPercent = (product.originalPrice && product.originalPrice > product.price)
    ? Math.round(((product.originalPrice - product.price) / product.originalPrice) * 100)
    : 0;

  // Formato en pesos argentinos limpio
  const formattedPrice = Math.round(product.price).toLocaleString('es-AR');
  const formattedOriginalPrice = product.originalPrice 
    ? Math.round(product.originalPrice).toLocaleString('es-AR') 
    : null;

  // Mensaje directo de WhatsApp para consultar por este artículo específico (incluye el código interno)
  const codeTag = product.code ? ` [Cód: ${product.code}]` : '';
  const waProductUrl = `https://wa.me/5493472498510?text=${encodeURIComponent(
    `Hola Casa Mucho Más! Me interesa consultar por: ${product.name}${codeTag} ($${formattedPrice}). ¿Tienen disponibilidad?`
  )}`;

  return (
    <article className={`luxury-card ${!isAvailable ? 'out-of-stock' : ''}`}>
      <div className="card-image-wrapper">
        {/* Badges */}
        <div className="card-badges-stack">
          {product.isPromotion && discountPercent > 0 && (
            <span className="curated-badge promo-tag">
              {discountPercent}% OFF
            </span>
          )}
          {!isAvailable && (
            <span className="curated-badge out-tag">
              Sin Stock
            </span>
          )}
        </div>
        
        <Image 
          src={product.image || '/images/bazar_cutlery.jpg'} 
          alt={product.name} 
          width={500} 
          height={500} 
          className="card-image"
          sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
          loading="lazy"
        />

        {/* Hover quick add on desktop */}
        <div className="card-overlay-actions">
          {isAvailable ? (
            <button 
              type="button"
              className={`quick-add-btn ${added ? 'added' : ''}`}
              onClick={handleAddToCart}
              aria-label={`Agregar ${product.name} a la bolsa`}
            >
              {added ? '✓ Agregado a la bolsa' : '+ Agregar a la bolsa'}
            </button>
          ) : (
            <a 
              href={waProductUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="quick-add-btn"
              style={{ textAlign: 'center', display: 'block' }}
            >
              Consultar reposición
            </a>
          )}
        </div>
      </div>

      <div className="card-details">
        {/* Category tag */}
        <div className="card-meta-row">
          <span className="card-category">
            {product.category || 'Bazar'}
            {product.subcategory ? ` • ${product.subcategory}` : ''}
          </span>
        </div>

        {/* Title */}
        <h3 className="card-title" title={product.name}>
          {product.name}
        </h3>

        {/* Short description */}
        {product.description && (
          <p className="card-short-desc">
            {product.description}
          </p>
        )}

        {/* Availability */}
        <div className="card-stock-status">
          {isAvailable ? (
            <span className="stock-in">
              <span className="status-dot green"></span>
              {stockCount <= 3 ? `Últimas ${stockCount} un.` : 'En stock'}
            </span>
          ) : (
            <span className="stock-out">
              <span className="status-dot gray"></span>
              Sin stock inmediato
            </span>
          )}
        </div>
        
        {/* Price Row (Clean ARS Pesos) */}
        <div className="card-pricing">
          <div className="price-main-group">
            <span className="card-price-currency">$</span>
            <span className="card-price">{formattedPrice}</span>
            {formattedOriginalPrice && (
              <span className="card-old-price">${formattedOriginalPrice}</span>
            )}
          </div>
        </div>

        {/* Mobile touch button */}
        <div className="mobile-card-action">
          {isAvailable ? (
            <button 
              type="button"
              className={`mobile-add-btn ${added ? 'added' : ''}`}
              onClick={handleAddToCart}
            >
              {added ? '✓ En bolsa' : '+ Agregar'}
            </button>
          ) : (
            <a 
              href={waProductUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="mobile-add-btn"
              style={{ display: 'block', textAlign: 'center', background: 'var(--bg-subtle)' }}
            >
              Consultar
            </a>
          )}
        </div>
      </div>
    </article>
  );
}
