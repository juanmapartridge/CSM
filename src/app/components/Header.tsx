"use client";

import Image from 'next/image';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useState, useEffect } from 'react';

import { STORE_CATEGORIES, CATEGORIES_META, norm, getCashDiscountPercent } from '@/lib/categories';

interface CartItem {
  id: string;
  code?: string;
  name: string;
  price: number;
  image: string;
  quantity: number;
  category: string;
  brand?: string;
}

export default function Header() {
  const pathname = usePathname();
  const [cartOpen, setCartOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [categoriesDropdownOpen, setCategoriesDropdownOpen] = useState(false);
  const [mobileCategoriesOpen, setMobileCategoriesOpen] = useState(true);

  // Cart state persisted in localStorage
  const [cartItems, setCartItems] = useState<CartItem[]>([]);

  // Load cart from storage on mount
  useEffect(() => {
    try {
      const saved = localStorage.getItem('csm_cart');
      if (saved) {
        setCartItems(JSON.parse(saved));
      }
    } catch {
      // ignore
    }
  }, []);

  // Save cart to storage
  useEffect(() => {
    try {
      localStorage.setItem('csm_cart', JSON.stringify(cartItems));
    } catch {
      // ignore
    }
  }, [cartItems]);

  // Listen for add-to-cart events from ProductCard
  useEffect(() => {
    const handleAddToCartEvent = (e: Event) => {
      const customEvent = e as CustomEvent<any>;
      const product = customEvent.detail;
      if (!product) return;

      setCartItems(prev => {
        const existing = prev.find(item => item.id === product.id);
        if (existing) {
          return prev.map(item => 
            item.id === product.id ? { ...item, quantity: item.quantity + 1 } : item
          );
        }
        return [...prev, {
          id: product.id,
          code: product.code,
          name: product.name,
          price: product.price,
          image: product.image || '/images/bazar_cutlery.jpg',
          quantity: 1,
          category: product.category || 'Bazar',
          brand: product.brand
        }];
      });

      // Show toast
      setToastMessage(`${product.name} agregado a tu bolsa`);
      setTimeout(() => setToastMessage(null), 3200);
    };

    window.addEventListener('csm-add-to-cart', handleAddToCartEvent);
    return () => window.removeEventListener('csm-add-to-cart', handleAddToCartEvent);
  }, []);

  // Close drawers on route change
  useEffect(() => {
    setMobileMenuOpen(false);
    setCartOpen(false);
    setSearchOpen(false);
    setCategoriesDropdownOpen(false);
  }, [pathname]);

  const updateQuantity = (id: string, delta: number) => {
    setCartItems(prev => {
      return prev.map(item => {
        if (item.id === id) {
          const newQty = item.quantity + delta;
          return newQty > 0 ? { ...item, quantity: newQty } : null;
        }
        return item;
      }).filter(Boolean) as CartItem[];
    });
  };

  const removeItem = (id: string) => {
    setCartItems(prev => prev.filter(item => item.id !== id));
  };

  const totalCartCount = cartItems.reduce((acc, item) => acc + item.quantity, 0);
  const cartSubtotal = cartItems.reduce((acc, item) => acc + (item.price * item.quantity), 0);
  const cartCashSubtotal = cartItems.reduce(
    (acc, item) => acc + item.price * item.quantity * (1 - getCashDiscountPercent(item.category) / 100),
    0
  );
  const formattedSubtotal = Math.round(cartSubtotal).toLocaleString('es-AR');
  const formattedCashSubtotal = Math.round(cartCashSubtotal).toLocaleString('es-AR');
  const hasNavidadInCart = cartItems.some(i => norm(i.category) === 'NAVIDAD');
  const allNavidadInCart = cartItems.length > 0 && cartItems.every(i => norm(i.category) === 'NAVIDAD');
  const cartDiscountLabel = allNavidadInCart
    ? '15% OFF Navidad'
    : hasNavidadInCart
    ? '15% OFF Navidad / 10% OFF resto'
    : '10% OFF';

  // WhatsApp checkout message generator:
  // INCLUYE EL CÓDIGO INTERNO para que la vendedora identifique rápidamente el artículo
  const getWhatsAppCheckoutUrl = () => {
    if (cartItems.length === 0) {
      return 'https://wa.me/5493472498510?text=Hola%20Casa%20Mucho%20M%C3%A1s%2C%20quisiera%20consultar%20por%20sus%20art%C3%ADculos%20de%20bazar.';
    }
    const itemsList = cartItems.map(i => {
      const codePart = i.code ? `[Cód: ${i.code}] ` : '';
      return `• ${i.quantity}x ${codePart}${i.name} - $${Math.round(i.price * i.quantity).toLocaleString('es-AR')}`;
    }).join('%0A');
    
    const msg = `Hola Casa Mucho Más! Quisiera coordinar el siguiente pedido de bazar:%0A%0A${itemsList}%0A%0A*Total: $${formattedSubtotal}*%0A*Efectivo / Transferencia (${cartDiscountLabel}): $${formattedCashSubtotal}*%0A¿Tienen disponibilidad para coordinar entrega o retiro en Local 1?`;
    return `https://wa.me/5493472498510?text=${msg}`;
  };

  return (
    <>
      {/* Toast Notification */}
      {toastMessage && (
        <div className="cart-toast" role="status">
          <div className="toast-content">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="toast-icon-svg">
              <path d="M6 2L3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z"></path>
              <line x1="3" y1="6" x2="21" y2="6"></line>
              <path d="M16 10a4 4 0 0 1-8 0"></path>
            </svg>
            <span className="toast-text">{toastMessage}</span>
            <button 
              type="button" 
              className="toast-action"
              onClick={() => { setToastMessage(null); setCartOpen(true); }}
            >
              Ver bolsa
            </button>
          </div>
        </div>
      )}

      {/* Top Announcement Ribbon */}
      <aside className="announcement-bar" aria-label="Información de pagos y envíos">
        <div className="container announcement-inner">
          <div className="announcement-marquee">
            <span className="announcement-item">
              15% OFF NAVIDAD • 10% OFF EFECTIVO / TRANSFERENCIA
            </span>
            <span className="bullet-sep">•</span>
            <span className="announcement-item">
              ESPAÑA 181, LOCAL 1
            </span>
            <span className="bullet-sep">•</span>
            <span className="announcement-item">
              ENVÍOS A TODO EL PAÍS
            </span>
          </div>
        </div>
      </aside>

      {/* Main Header */}
      <header className="header">
        <div className="container header-container">
          
          {/* Mobile Hamburger Trigger */}
          <div className="header-mobile-trigger">
            <button 
              type="button"
              className="icon-touch-btn" 
              onClick={() => setMobileMenuOpen(true)}
              aria-label="Abrir menú"
            >
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round">
                <line x1="3" y1="7" x2="21" y2="7"></line>
                <line x1="3" y1="12" x2="21" y2="12"></line>
                <line x1="3" y1="17" x2="15" y2="17"></line>
              </svg>
            </button>
          </div>

          {/* Desktop Navigation Links */}
          <nav className="nav-menu" aria-label="Menú principal">
            <Link 
              href="/" 
              className={`nav-link ${pathname === '/' ? 'active' : ''}`}
            >
              Inicio
            </Link>
            <Link 
              href="/productos" 
              className={`nav-link ${pathname === '/productos' && !categoriesDropdownOpen ? 'active' : ''}`}
            >
              Catálogo
            </Link>

            {/* Categorías Dropdown */}
            <div 
              className="nav-dropdown-container"
              onMouseEnter={() => setCategoriesDropdownOpen(true)}
              onMouseLeave={() => setCategoriesDropdownOpen(false)}
            >
              <Link
                href="/categorias"
                className={`nav-link nav-dropdown-toggle ${categoriesDropdownOpen || pathname.startsWith('/categorias') ? 'active' : ''}`}
                onClick={(e) => {
                  // Si hace clic en móvil o con teclado permite ir directo a /categorias
                }}
                aria-haspopup="true"
                aria-expanded={categoriesDropdownOpen}
              >
                <span>Categorías</span>
                <span className="dropdown-arrow-icon">▾</span>
              </Link>

              {categoriesDropdownOpen && (
                <div className="nav-categories-dropdown animate-fade-in" role="menu">
                  <Link 
                    href="/categorias" 
                    className="category-dropdown-link all-cats-link"
                    onClick={() => setCategoriesDropdownOpen(false)}
                    role="menuitem"
                  >
                    <span>Ver Todas las Categorías</span>
                    <span className="dropdown-count-pill">{STORE_CATEGORIES.length}</span>
                  </Link>
                  <div className="dropdown-separator"></div>
                  {STORE_CATEGORIES.map(cat => (
                    <Link
                      key={cat}
                      href={`/productos?cat=${encodeURIComponent(cat)}`}
                      className="category-dropdown-link"
                      onClick={() => setCategoriesDropdownOpen(false)}
                      role="menuitem"
                    >
                      <span className="dropdown-link-inner">
                        <span>{cat}</span>
                      </span>
                      <span className="cat-drop-arrow">›</span>
                    </Link>
                  ))}
                </div>
              )}
            </div>
          </nav>

          {/* Centered Brand Identity - Using casa_vtracer_transparent.svg */}
          <Link href="/" className="brand-logo" aria-label="Casa Mucho Más - Inicio">
            <div className="logo-wrapper">
              <Image 
                src="/casa_vtracer_transparent.svg" 
                alt="Casa Mucho Más" 
                width={130} 
                height={65} 
                priority
                unoptimized
                className="logo-image" 
              />
            </div>
          </Link>

          {/* Right Actions */}
          <div className="header-actions">
            {/* Search Trigger */}
            <button 
              type="button"
              className={`icon-touch-btn header-search-trigger ${searchOpen ? 'active' : ''}`}
              onClick={() => setSearchOpen(!searchOpen)}
              aria-label="Buscar artículos"
              title="Buscar en el catálogo"
            >
              <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <circle cx="11" cy="11" r="8"></circle>
                <line x1="21" y1="21" x2="16.65" y2="16.65"></line>
              </svg>
            </button>

            {/* Admin Badge */}
            <Link 
              href="/admin" 
              className={`admin-badge-btn ${pathname === '/admin' ? 'active' : ''}`}
              title="Panel de Administración y Stock"
            >
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                <rect x="3" y="3" width="7" height="7"></rect>
                <rect x="14" y="3" width="7" height="7"></rect>
                <rect x="14" y="14" width="7" height="7"></rect>
                <rect x="3" y="14" width="7" height="7"></rect>
              </svg>
              <span className="admin-btn-text">Gestión</span>
            </Link>

            {/* Cart Trigger */}
            <button 
              type="button"
              className="cart-icon-btn" 
              onClick={() => setCartOpen(true)}
              aria-label={`Bolsa de compras con ${totalCartCount} artículos`}
            >
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
                <path d="M6 2L3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-2z"></path>
                <line x1="3" y1="6" x2="21" y2="6"></line>
                <path d="M16 10a4 4 0 0 1-8 0"></path>
              </svg>
              {totalCartCount > 0 && (
                <span className="cart-counter">{totalCartCount}</span>
              )}
            </button>
          </div>
        </div>

        {/* Expandable Search Input Bar */}
        {searchOpen && (
          <div className="search-dropdown-bar container animate-fade-in">
            <form 
              action="/productos" 
              method="GET" 
              className="search-form-inner"
              onSubmit={(e) => {
                if (!searchQuery.trim()) e.preventDefault();
              }}
            >
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <circle cx="11" cy="11" r="8"></circle>
                <line x1="21" y1="21" x2="16.65" y2="16.65"></line>
              </svg>
              <input 
                type="text" 
                placeholder="Buscar vajilla, cocina, jarrones, velas..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                autoFocus
                className="search-field"
              />
              <button 
                type="button" 
                className="search-close-btn"
                onClick={() => setSearchOpen(false)}
                aria-label="Cerrar buscador"
              >
                ✕
              </button>
            </form>
          </div>
        )}
      </header>

      {/* Slide-out Mobile Menu Drawer */}
      {mobileMenuOpen && (
        <div className="drawer-overlay" onClick={() => setMobileMenuOpen(false)}>
          <div 
            className="mobile-drawer-panel" 
            onClick={(e) => e.stopPropagation()}
            role="dialog"
            aria-modal="true"
            aria-label="Menú de opciones"
          >
            <div className="drawer-header">
              <div className="drawer-logo">
                <Image 
                  src="/casa_vtracer_transparent.svg" 
                  alt="Casa Mucho Más" 
                  width={110} 
                  height={55} 
                  unoptimized
                />
              </div>
              <button 
                type="button" 
                className="drawer-close-btn" 
                onClick={() => setMobileMenuOpen(false)}
                aria-label="Cerrar menú"
              >
                ✕
              </button>
            </div>

            <div className="drawer-body">
              <nav className="mobile-nav-links">
                <Link 
                  href="/" 
                  className={`mobile-nav-item ${pathname === '/' ? 'active' : ''}`}
                  onClick={() => setMobileMenuOpen(false)}
                >
                  <span>Inicio</span>
                  <span className="arrow-nav">→</span>
                </Link>

                {/* Categorías Expandable in Mobile Drawer */}
                <div className="mobile-nav-group-wrapper">
                  <button 
                    type="button" 
                    className="mobile-nav-group-header"
                    onClick={() => setMobileCategoriesOpen(!mobileCategoriesOpen)}
                    aria-expanded={mobileCategoriesOpen}
                  >
                    <span className="group-title-with-badge">
                      <span>Categorías</span>
                      <span className="cats-count-badge">{STORE_CATEGORIES.length}</span>
                    </span>
                    <span className={`accordion-chevron ${mobileCategoriesOpen ? 'open' : ''}`}>▾</span>
                  </button>

                  {mobileCategoriesOpen && (
                    <div className="mobile-category-submenu animate-fade-in">
                      <Link 
                        href="/categorias"
                        className="mobile-subcat-link all-products-link"
                        onClick={() => setMobileMenuOpen(false)}
                      >
                        <span>Ver Todas las Categorías</span>
                        <span className="subcat-arrow">→</span>
                      </Link>
                      {STORE_CATEGORIES.map(cat => (
                        <Link
                          key={cat}
                          href={`/productos?cat=${encodeURIComponent(cat)}`}
                          className="mobile-subcat-link"
                          onClick={() => setMobileMenuOpen(false)}
                        >
                          <span>{cat}</span>
                          <span className="subcat-arrow">›</span>
                        </Link>
                      ))}
                    </div>
                  )}
                </div>

                <Link 
                  href="/productos" 
                  className={`mobile-nav-item ${pathname === '/productos' ? 'active' : ''}`}
                  onClick={() => setMobileMenuOpen(false)}
                >
                  <span>Catálogo Completo</span>
                  <span className="arrow-nav">→</span>
                </Link>

                <Link 
                  href="/admin" 
                  className={`mobile-nav-item mobile-admin-link ${pathname === '/admin' ? 'active' : ''}`}
                  onClick={() => setMobileMenuOpen(false)}
                >
                  <span className="admin-link-content">
                    <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <rect x="3" y="3" width="7" height="7"></rect>
                      <rect x="14" y="3" width="7" height="7"></rect>
                      <rect x="14" y="14" width="7" height="7"></rect>
                      <rect x="3" y="14" width="7" height="7"></rect>
                    </svg>
                    <span>Panel de Gestión (Stock)</span>
                  </span>
                  <span className="arrow-nav">→</span>
                </Link>
              </nav>

              <div className="drawer-assistance-card">
                <span className="concierge-tag">ATENCIÓN & REDES</span>
                <p>Consultanos stock, medidas o envíos directamente por WhatsApp o Instagram.</p>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', marginTop: '10px' }}>
                  <a 
                    href="https://wa.me/5493472498510?text=Hola%20Casa%20Mucho%20M%C3%A1s%2C%20quisiera%20consultar%20por%20los%20productos%20de%20bazar" 
                    target="_blank" 
                    rel="noopener noreferrer" 
                    className="btn-whatsapp-drawer"
                  >
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor">
                      <path d="M12.031 2C6.5 2 2 6.5 2 12.031c0 1.95.556 3.774 1.523 5.32L2.094 22l4.82-.996a10.02 10.02 0 0 0 5.117 1.398c5.531 0 10.031-4.5 10.031-10.031S17.562 2 12.031 2zm5.727 14.168c-.238.672-1.39 1.285-1.922 1.344-.504.055-.992.215-3.328-.707-2.617-1.035-4.32-3.691-4.453-3.867-.133-.176-1.074-1.426-1.074-2.723 0-1.297.684-1.934.926-2.195.242-.262.531-.328.707-.328.176 0 .352.004.504.012.164.008.383-.062.598.453.223.535.758 1.848.824 1.984.066.137.11.297.02.473-.09.176-.133.285-.266.441-.133.156-.277.348-.398.469-.133.133-.27.277-.117.543.152.266.684 1.129 1.469 1.828 1.012.902 1.867 1.184 2.133 1.316.266.133.422.11.578-.066.156-.176.664-.77.844-1.035.176-.266.355-.223.594-.133.242.09 1.531.723 1.797.855.266.133.441.199.508.312.066.113.066.656-.172 1.328z"/>
                    </svg>
                    Escribir a la Vendedora
                  </a>
                  <a 
                    href="https://www.instagram.com/casamuchomas/" 
                    target="_blank" 
                    rel="noopener noreferrer" 
                    className="btn-instagram-drawer"
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      gap: '8px',
                      padding: '10px 14px',
                      borderRadius: '10px',
                      background: 'linear-gradient(135deg, #f09433 0%, #e6683c 25%, #dc2743 50%, #cc2366 75%, #bc1888 100%)',
                      color: '#ffffff',
                      fontSize: '0.86rem',
                      fontWeight: 600,
                      textDecoration: 'none'
                    }}
                  >
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <rect x="2" y="2" width="20" height="20" rx="5" ry="5"></rect>
                      <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z"></path>
                      <line x1="17.5" y1="6.5" x2="17.51" y2="6.5"></line>
                    </svg>
                    Instagram @casamuchomas
                  </a>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Slide-over Cart Drawer */}
      {cartOpen && (
        <div className="drawer-overlay" onClick={() => setCartOpen(false)}>
          <aside 
            className="cart-drawer-panel" 
            onClick={(e) => e.stopPropagation()}
            role="dialog"
            aria-modal="true"
            aria-label="Bolsa de compras"
          >
            <div className="cart-drawer-header">
              <div className="cart-drawer-title-row">
                <span className="cart-title">Bolsa de Compras</span>
                <span className="cart-badge-count">{totalCartCount}</span>
              </div>
              <button 
                type="button" 
                className="drawer-close-btn"
                onClick={() => setCartOpen(false)}
                aria-label="Cerrar bolsa"
              >
                ✕
              </button>
            </div>

            {/* Items list */}
            <div className="cart-drawer-items">
              {cartItems.length === 0 ? (
                <div className="cart-empty-state">
                  <div className="empty-cart-icon-wrap">
                    <svg width="46" height="46" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" style={{ opacity: 0.5 }}>
                      <path d="M6 2L3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z"></path>
                      <line x1="3" y1="6" x2="21" y2="6"></line>
                      <path d="M16 10a4 4 0 0 1-8 0"></path>
                    </svg>
                  </div>
                  <h4>Tu bolsa está vacía</h4>
                  <p>Explorá nuestro catálogo de bazar para seleccionar artículos.</p>
                  <Link 
                    href="/productos" 
                    className="btn-primary"
                    onClick={() => setCartOpen(false)}
                  >
                    Ver Catálogo
                  </Link>
                </div>
              ) : (
                cartItems.map((item) => (
                  <div key={item.id} className="cart-item-row">
                    <div className="cart-item-thumb">
                      <Image 
                        src={item.image || '/images/bazar_cutlery.jpg'} 
                        alt={item.name} 
                        width={70} 
                        height={70} 
                        className="cart-thumb-img"
                        unoptimized
                      />
                    </div>
                    <div className="cart-item-info">
                      <span className="cart-item-cat">
                        {item.category || 'Bazar'}
                      </span>
                      <h5 className="cart-item-title">{item.name}</h5>

                      <span className="cart-item-price">
                        ${Math.round(item.price).toLocaleString('es-AR')}
                      </span>
                      
                      <div className="cart-item-controls">
                        <div className="qty-stepper">
                          <button 
                            type="button" 
                            onClick={() => updateQuantity(item.id, -1)}
                            aria-label="Reducir cantidad"
                          >
                            –
                          </button>
                          <span>{item.quantity}</span>
                          <button 
                            type="button" 
                            onClick={() => updateQuantity(item.id, 1)}
                            aria-label="Aumentar cantidad"
                          >
                            +
                          </button>
                        </div>
                        <button 
                          type="button" 
                          className="cart-item-delete"
                          onClick={() => removeItem(item.id)}
                          aria-label="Eliminar artículo"
                        >
                          Eliminar
                        </button>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>

            {/* Footer Summary */}
            {cartItems.length > 0 && (
              <div className="cart-drawer-footer">
                <div className="summary-row">
                  <span>Subtotal</span>
                  <span className="summary-value">${formattedSubtotal}</span>
                </div>
                <div className="summary-row summary-cash-row">
                  <span>Efectivo o transferencia ({cartDiscountLabel})</span>
                  <span className="summary-cash-value">${formattedCashSubtotal}</span>
                </div>
                
                <div className="cart-checkout-actions">
                  <a 
                    href={getWhatsAppCheckoutUrl()}
                    target="_blank" 
                    rel="noopener noreferrer"
                    className="btn-primary btn-whatsapp-checkout"
                  >
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor">
                      <path d="M12.031 2C6.5 2 2 6.5 2 12.031c0 1.95.556 3.774 1.523 5.32L2.094 22l4.82-.996a10.02 10.02 0 0 0 5.117 1.398c5.531 0 10.031-4.5 10.031-10.031S17.562 2 12.031 2zm5.727 14.168c-.238.672-1.39 1.285-1.922 1.344-.504.055-.992.215-3.328-.707-2.617-1.035-4.32-3.691-4.453-3.867-.133-.176-1.074-1.426-1.074-2.723 0-1.297.684-1.934.926-2.195.242-.262.531-.328.707-.328.176 0 .352.004.504.012.164.008.383-.062.598.453.223.535.758 1.848.824 1.984.066.137.11.297.02.473-.09.176-.133.285-.266.441-.133.156-.277.348-.398.469-.133.133-.27.277-.117.543.152.266.684 1.129 1.469 1.828 1.012.902 1.867 1.184 2.133 1.316.266.133.422.11.578-.066.156-.176.664-.77.844-1.035.176-.266.355-.223.594-.133.242.09 1.531.723 1.797.855.266.133.441.199.508.312.066.113.066.656-.172 1.328z"/>
                    </svg>
                    Pedir por WhatsApp
                  </a>
                  <button 
                    type="button" 
                    className="btn-secondary"
                    onClick={() => setCartOpen(false)}
                  >
                    Seguir viendo artículos
                  </button>
                </div>
              </div>
            )}
          </aside>
        </div>
      )}
    </>
  );
}
