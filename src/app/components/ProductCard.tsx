"use client";

import Image from 'next/image';
import { useState } from 'react';

interface Product {
  id: string;
  name: string;
  description: string;
  price: number;
  originalPrice?: number;
  stock: number;
  image: string;
  category: string;
  isPromotion?: boolean;
}

export default function ProductCard({ product }: { product: Product }) {
  const [added, setAdded] = useState(false);

  const handleAddToCart = () => {
    setAdded(true);
    setTimeout(() => setAdded(false), 2000);
  };

  const discountPercent = product.originalPrice 
    ? Math.round(((product.originalPrice - product.price) / product.originalPrice) * 100) 
    : 0;

  return (
    <article className="luxury-card">
      <div className="card-image-wrapper">
        {product.isPromotion && (
          <span className="curated-badge">
            {discountPercent > 0 ? `-${discountPercent}%` : 'Destacado'}
          </span>
        )}
        
        <Image 
          src={product.image} 
          alt={product.name} 
          width={500} 
          height={500} 
          className="card-image"
          sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
        />

        <div className="card-overlay-actions">
          <button 
            type="button"
            className={`quick-add-btn ${added ? 'added' : ''}`}
            onClick={handleAddToCart}
          >
            {added ? '✓ Agregado al carrito' : 'Agregar al carrito'}
          </button>
        </div>
      </div>

      <div className="card-details">
        <span className="card-category">{product.category}</span>
        <h3 className="card-title">{product.name}</h3>
        <p className="card-short-desc">{product.description}</p>
        
        <div className="card-pricing">
          <span className="card-price">${product.price.toLocaleString('es-AR', { minimumFractionDigits: 2 })}</span>
          {product.originalPrice && (
            <span className="card-old-price">${product.originalPrice.toLocaleString('es-AR', { minimumFractionDigits: 2 })}</span>
          )}
          {product.stock <= 5 && (
            <span className="stock-alert">Últimas {product.stock} un.</span>
          )}
        </div>
      </div>
    </article>
  );
}
