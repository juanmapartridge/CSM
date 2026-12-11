"use client";

import Image from 'next/image';
import { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { getCashDiscountPercent } from '@/lib/categories';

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
  images?: string[];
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
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [activePhotoIndex, setActivePhotoIndex] = useState(0);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  // Obtener todas las fotos del producto (hasta 3)
  const rawPhotos: string[] = (Array.isArray(product.images) && product.images.length > 0)
    ? product.images.filter(Boolean)
    : (product.image ? [product.image] : ['/images/bazar_cutlery.jpg']);

  const photos = rawPhotos.length > 0 ? rawPhotos : ['/images/bazar_cutlery.jpg'];

  const stockCount = typeof product.qty !== 'undefined' ? product.qty : (product.stock ?? 0);
  const isAvailable = stockCount > 0;

  const handleAddToCart = (e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    setAdded(true);
    if (typeof window !== 'undefined') {
      window.dispatchEvent(new CustomEvent('csm-add-to-cart', { detail: product }));
    }
    setTimeout(() => setAdded(false), 2200);
  };

  const openModal = (e?: React.MouseEvent, index: number = 0) => {
    if (e) e.stopPropagation();
    setActivePhotoIndex(index);
    setIsModalOpen(true);
  };

  const closeModal = () => {
    setIsModalOpen(false);
  };

  // Atajos de teclado y bloqueo de scroll al abrir la vista enfocada del producto
  useEffect(() => {
    if (!isModalOpen) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') closeModal();
      if (e.key === 'ArrowRight' && photos.length > 1) {
        setActivePhotoIndex(prev => (prev + 1) % photos.length);
      }
      if (e.key === 'ArrowLeft' && photos.length > 1) {
        setActivePhotoIndex(prev => (prev - 1 + photos.length) % photos.length);
      }
    };

    const originalOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', handleKeyDown);

    return () => {
      document.body.style.overflow = originalOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isModalOpen, photos.length]);

  const discountPercent = (product.originalPrice && product.originalPrice > product.price)
    ? Math.round(((product.originalPrice - product.price) / product.originalPrice) * 100)
    : 0;

  const cashDiscountPct = getCashDiscountPercent(product.category);
  const formattedPrice = Math.round(product.price).toLocaleString('es-AR');
  const formattedCashPrice = Math.round(product.price * (1 - cashDiscountPct / 100)).toLocaleString('es-AR');
  const formattedOriginalPrice = product.originalPrice 
    ? Math.round(product.originalPrice).toLocaleString('es-AR') 
    : null;

  const codeTag = product.code ? ` [Cód: ${product.code}]` : '';
  const waProductUrl = `https://wa.me/5493472498510?text=${encodeURIComponent(
    `Hola Casa Mucho Más! Me interesa consultar por: ${product.name}${codeTag} ($${formattedPrice}). ¿Tienen disponibilidad?`
  )}`;

  return (
    <>
      <article className={`luxury-card ${!isAvailable ? 'out-of-stock' : ''}`}>
        {/* Envoltorio de imagen con cursor interactivo y animación */}
        <div 
          className="card-image-wrapper interactive-image-wrapper"
          onClick={() => openModal(undefined, 0)}
          title="Hacé clic para agrandar y ver las fotos de este producto"
        >
          {/* Badges superiores */}
          <div className="card-badges-stack">
            {(product.isPromotion || discountPercent > 0) && (
              <span className="curated-badge promo-tag">
                SALE{discountPercent > 0 ? ` • ${discountPercent}% OFF` : ''}
              </span>
            )}
            {!isAvailable && (
              <span className="curated-badge out-tag">
                Sin Stock
              </span>
            )}
          </div>

          {/* Indicador de fotos múltiples si tiene más de 1 */}
          {photos.length > 1 && (
            <div className="multi-photos-badge" title={`${photos.length} fotos disponibles`}>
              <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2">
                <rect x="3" y="3" width="18" height="18" rx="2" ry="2"></rect>
                <circle cx="8.5" cy="8.5" r="1.5"></circle>
                <polyline points="21 15 16 10 5 21"></polyline>
              </svg>
              <span>{photos.length} fotos</span>
            </div>
          )}

          {/* Imagen con animación zoom al pasar el cursor */}
          <Image 
            src={photos[0]} 
            alt={product.name} 
            width={500} 
            height={500} 
            className="card-image zoomable-photo"
            sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
            loading="lazy"
            unoptimized
          />

          {/* Overlay interactivo para agrandar foto */}
          <div className="card-zoom-overlay">
            <span className="zoom-overlay-hint">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <circle cx="11" cy="11" r="8"></circle>
                <line x1="21" y1="21" x2="16.65" y2="16.65"></line>
                <line x1="11" y1="8" x2="11" y2="14"></line>
                <line x1="8" y1="11" x2="14" y2="11"></line>
              </svg>
              <span>Ver Fotos</span>
            </span>
          </div>

          {/* Hover quick add en desktop */}
          <div className="card-overlay-actions">
            {isAvailable ? (
              <button 
                type="button" 
                className={`quick-add-btn ${added ? 'added' : ''}`}
                onClick={handleAddToCart}
                aria-label={`Agregar ${product.name} a la bolsa`}
              >
                {added ? 'Agregado a la bolsa' : '+ Agregar a la bolsa'}
              </button>
            ) : (
              <a 
                href={waProductUrl}
                target="_blank" 
                rel="noopener noreferrer" 
                className="quick-add-btn"
                style={{ textAlign: 'center', display: 'block' }}
                onClick={(e) => e.stopPropagation()}
              >
                Consultar reposición
              </a>
            )}
          </div>
        </div>

        <div className="card-details">
          {/* Categoría */}
          <div className="card-meta-row">
            <span className="card-category">
              {product.category || 'Bazar'}
              {product.subcategory ? ` • ${product.subcategory}` : ''}
            </span>
          </div>

          {/* Título (hacer clic también abre la vista enfocada) */}
          <h3 
            className="card-title clickable-title" 
            title={product.name}
            onClick={() => openModal(undefined, 0)}
          >
            {product.name}
          </h3>

          {/* Descripción corta */}
          {product.description && (
            <p className="card-short-desc">
              {product.description}
            </p>
          )}

          {/* Estado de stock */}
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
          
          {/* Precios */}
          <div className="card-pricing">
            <div className="price-main-group">
              <span className="card-price-currency">$</span>
              <span className="card-price">{formattedPrice}</span>
              {formattedOriginalPrice && (
                <span className="card-old-price">${formattedOriginalPrice}</span>
              )}
            </div>
            <p className="card-cash-discount">
              <strong>${formattedCashPrice}</strong> en efectivo o transf. ({cashDiscountPct}% OFF)
            </p>
          </div>

          {/* Botón táctil en móviles */}
          <div className="mobile-card-action">
            {isAvailable ? (
              <button 
                type="button" 
                className={`mobile-add-btn ${added ? 'added' : ''}`}
                onClick={handleAddToCart}
              >
                {added ? 'En bolsa' : '+ Agregar'}
              </button>
            ) : (
              <a 
                href={waProductUrl}
                target="_blank" 
                rel="noopener noreferrer" 
                className="mobile-add-btn"
                style={{ display: 'block', textAlign: 'center', background: 'var(--bg-subtle)' }}
                onClick={(e) => e.stopPropagation()}
              >
                Consultar
              </a>
            )}
          </div>
        </div>
      </article>

      {/* ========================================================
          PANTALLA / MODAL ENFOCADO EXCLUSIVO PARA EL PRODUCTO
          Permite visualizar en gran tamaño todas las fotos (hasta 3),
          con animación, galería de miniaturas, detalles y compra rápida
         ======================================================== */}
      {isModalOpen && mounted && createPortal(
        <div 
          className="product-focus-modal-overlay" 
          onClick={closeModal}
          role="dialog"
          aria-modal="true"
          aria-label={`Detalles y fotos de ${product.name}`}
        >
          <div 
            className="product-focus-modal-container animate-modal-zoom"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Botón de cierre (cruz visible en desktop y fija en celular) */}
            <button 
              type="button" 
              className="modal-close-trigger"
              onClick={closeModal}
              aria-label="Cerrar vista de producto"
              title="Cerrar vista (Esc)"
            >
              ✕
            </button>

            <div className="product-focus-modal-grid">
              {/* COLUMNA DE FOTOS Y GALERÍA */}
              <div className="modal-gallery-column">
                <div className="modal-main-image-viewport">
                  {/* Imagen principal activa */}
                  <Image 
                    src={photos[activePhotoIndex]} 
                    alt={`${product.name} - Foto ${activePhotoIndex + 1}`}
                    width={800}
                    height={800}
                    className="modal-main-image"
                    priority
                    unoptimized
                  />

                  {/* Flechas de navegación si hay más de 1 foto */}
                  {photos.length > 1 && (
                    <>
                      <button 
                        type="button" 
                        className="gallery-nav-arrow arrow-prev"
                        onClick={() => setActivePhotoIndex(prev => (prev - 1 + photos.length) % photos.length)}
                        aria-label="Foto anterior"
                      >
                        ‹
                      </button>
                      <button 
                        type="button" 
                        className="gallery-nav-arrow arrow-next"
                        onClick={() => setActivePhotoIndex(prev => (prev + 1) % photos.length)}
                        aria-label="Foto siguiente"
                      >
                        ›
                      </button>
                      
                      {/* Indicador de posición de foto */}
                      <div className="photo-counter-chip">
                        <span>{activePhotoIndex + 1} / {photos.length}</span>
                      </div>
                    </>
                  )}
                </div>

                {/* Fila de miniaturas de fotos (hasta 3 fotos) */}
                {photos.length > 1 && (
                  <div className="modal-thumbnails-strip">
                    {photos.map((photoUrl, idx) => (
                      <button 
                        key={idx}
                        type="button"
                        className={`thumb-button ${activePhotoIndex === idx ? 'active' : ''}`}
                        onClick={() => setActivePhotoIndex(idx)}
                        aria-label={`Ver foto ${idx + 1}`}
                      >
                        <Image 
                          src={photoUrl} 
                          alt={`Miniatura ${idx + 1}`}
                          width={90}
                          height={90}
                          className="thumb-image"
                          unoptimized
                        />
                      </button>
                    ))}
                  </div>
                )}
              </div>

              {/* COLUMNA DE DETALLES Y ACCIONES */}
              <div className="modal-info-column">
                <div className="modal-meta-header">
                  <span className="modal-category-badge">
                    {product.category || 'Bazar'}
                    {product.subcategory ? ` • ${product.subcategory}` : ''}
                  </span>
                  {product.code && (
                    <span className="modal-sku-badge">Cód: {product.code}</span>
                  )}
                </div>

                <h2 className="modal-product-title">{product.name}</h2>

                {/* Precios y descuento */}
                <div className="modal-pricing-box">
                  <div className="modal-price-row">
                    <span className="modal-currency">$</span>
                    <span className="modal-price-val">{formattedPrice}</span>
                    {formattedOriginalPrice && (
                      <span className="modal-old-price">${formattedOriginalPrice}</span>
                    )}
                    {(product.isPromotion || discountPercent > 0) && (
                      <span className="modal-discount-pill">
                        SALE{discountPercent > 0 ? ` • ${discountPercent}% OFF` : ''}
                      </span>
                    )}
                  </div>
                  <div className="modal-cash-discount">
                    <strong>${formattedCashPrice}</strong> abonando en efectivo o transferencia <span>({cashDiscountPct}% OFF)</span>
                  </div>
                </div>

                {/* Disponibilidad */}
                <div className="modal-stock-row">
                  {isAvailable ? (
                    <span className="stock-in">
                      <span className="status-dot green"></span>
                      {stockCount <= 3 ? `¡Últimas ${stockCount} unidades disponibles!` : 'Artículo disponible en stock'}
                    </span>
                  ) : (
                    <span className="stock-out">
                      <span className="status-dot gray"></span>
                      Sin stock en este momento
                    </span>
                  )}
                </div>

                {/* Descripción y detalles */}
                {product.description && (
                  <div className="modal-description-box">
                    <h4 className="modal-desc-heading">Descripción del artículo</h4>
                    <p className="modal-desc-text">{product.description}</p>
                  </div>
                )}

                {/* Atributos adicionales */}
                {(product.brand || product.color || product.size) && (
                  <div className="modal-attributes-list">
                    {product.brand && (
                      <div className="attr-item">
                        <span className="attr-label">Marca:</span>
                        <span className="attr-val">{product.brand}</span>
                      </div>
                    )}
                    {product.color && (
                      <div className="attr-item">
                        <span className="attr-label">Color / Tono:</span>
                        <span className="attr-val">{product.color}</span>
                      </div>
                    )}
                    {product.size && (
                      <div className="attr-item">
                        <span className="attr-label">Medidas:</span>
                        <span className="attr-val">{product.size}</span>
                      </div>
                    )}
                  </div>
                )}

                {/* Botones de acción principales */}
                <div className="modal-action-buttons">
                  {isAvailable ? (
                    <button 
                      type="button" 
                      className={`btn-primary modal-buy-btn ${added ? 'added' : ''}`}
                      onClick={handleAddToCart}
                    >
                      {added ? '¡Agregado a tu bolsa de compras!' : '+ Agregar a la bolsa de compras'}
                    </button>
                  ) : (
                    <div className="out-of-stock-notice">
                      <p>Este producto no tiene unidades disponibles en este momento.</p>
                    </div>
                  )}

                  <a 
                    href={waProductUrl}
                    target="_blank" 
                    rel="noopener noreferrer" 
                    className="btn-modal-whatsapp"
                  >
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
                      <path d="M12.031 2C6.5 2 2 6.5 2 12.031c0 1.95.556 3.774 1.523 5.32L2.094 22l4.82-.996a10.02 10.02 0 0 0 5.117 1.398c5.531 0 10.031-4.5 10.031-10.031S17.562 2 12.031 2zm5.727 14.168c-.238.672-1.39 1.285-1.922 1.344-.504.055-.992.215-3.328-.707-2.617-1.035-4.32-3.691-4.453-3.867-.133-.176-1.074-1.426-1.074-2.723 0-1.297.684-1.934.926-2.195.242-.262.531-.328.707-.328.176 0 .352.004.504.012.164.008.383-.062.598.453.223.535.758 1.848.824 1.984.066.137.11.297.02.473-.09.176-.133.285-.266.441-.133.156-.277.348-.398.469-.133.133-.27.277-.117.543.152.266.684 1.129 1.469 1.828 1.012.902 1.867 1.184 2.133 1.316.266.133.422.11.578-.066.156-.176.664-.77.844-1.035.176-.266.355-.223.594-.133.242.09 1.531.723 1.797.855.266.133.441.199.508.312.066.113.066.656-.172 1.328z"/>
                    </svg>
                    <span>Consultar por WhatsApp</span>
                  </a>
                </div>

                <div className="modal-guarantee-note">
                  <span>{cashDiscountPct}% OFF en efectivo o transferencia • España 181, Local 1 • Envíos a todo el país</span>
                </div>

                {/* Botón inferior para cerrar la vista */}
                <div className="modal-footer-close-bar">
                  <button 
                    type="button" 
                    className="modal-secondary-close-btn"
                    onClick={closeModal}
                    aria-label="Cerrar vista de producto"
                  >
                    <span>✕ Cerrar vista de producto</span>
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>,
        document.body
      )}
    </>
  );
}
