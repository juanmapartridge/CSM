"use client";

import Image from 'next/image';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useState } from 'react';

export default function Header() {
  const pathname = usePathname();
  const [cartOpen, setCartOpen] = useState(false);

  return (
    <>
      {/* Top Luxury Announcement Bar */}
      <div className="announcement-bar">
        <p className="announcement-text">
          <span>ENVÍOS A TODO EL PAÍS</span>
          <span className="bullet-sep">•</span>
          <span>PIEZAS ARTESANALES & DISEÑO ATEMPORAL</span>
          <span className="bullet-sep">•</span>
          <span>3 Y 6 CUOTAS SIN INTERÉS</span>
        </p>
      </div>

      {/* Main Header */}
      <header className="header">
        <div className="container header-container">
          {/* Left Nav */}
          <nav className="nav-menu">
            <Link 
              href="/" 
              className={`nav-link ${pathname === '/' ? 'active' : ''}`}
            >
              Inicio
            </Link>
            <Link 
              href="/productos" 
              className={`nav-link ${pathname === '/productos' ? 'active' : ''}`}
            >
              Colección
            </Link>
            <Link 
              href="/ofertas" 
              className={`nav-link ${pathname === '/ofertas' ? 'active' : ''}`}
            >
              Ofertas
            </Link>
          </nav>

          {/* Centered Brand Identity */}
          <Link href="/" className="brand-logo" aria-label="Casa Mucho Más Home">
            <div className="logo-wrapper">
              <Image 
                src="/images/logo.png" 
                alt="Casa Mucho Más" 
                width={120} 
                height={120} 
                priority
                className="logo-image" 
              />
            </div>
          </Link>

          {/* Right Actions */}
          <div className="header-actions">
            <Link 
              href="/admin" 
              className={`admin-badge-btn ${pathname === '/admin' ? 'active' : ''}`}
              title="Panel de Administración"
            >
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                <rect x="3" y="3" width="7" height="7"></rect>
                <rect x="14" y="3" width="7" height="7"></rect>
                <rect x="14" y="14" width="7" height="7"></rect>
                <rect x="3" y="14" width="7" height="7"></rect>
              </svg>
              <span>Gestión</span>
            </Link>

            <button 
              className="cart-icon-btn" 
              onClick={() => setCartOpen(!cartOpen)}
              aria-label="Carrito de compras"
            >
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
                <path d="M6 2L3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-2z"></path>
                <line x1="3" y1="6" x2="21" y2="6"></line>
                <path d="M16 10a4 4 0 0 1-8 0"></path>
              </svg>
              <span className="cart-counter">2</span>
            </button>
          </div>
        </div>
      </header>
    </>
  );
}
