import type { Metadata, Viewport } from 'next';
import './globals.css';
import Header from './components/Header';
import Link from 'next/link';
import Image from 'next/image';

export const metadata: Metadata = {
  title: 'Casa Mucho Más | Tienda Online',
  description: 'Catálogo online de Casa Mucho Más. Artículos de bazar, hogar y novedades con envíos a todo el país y atención directa por WhatsApp.',
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  maximumScale: 5,
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="es">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link 
          href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,400;0,600;1,400&family=Plus+Jakarta+Sans:wght@300;400;500;600;700&display=swap" 
          rel="stylesheet" 
        />
      </head>
      <body>
        <Header />
        
        <main className="main-content">
          {children}
        </main>
        
        {/* Footer */}
        <footer className="luxury-footer">
          <div className="container footer-grid">
            {/* Brand column */}
            <div className="footer-col brand-col">
              <div className="footer-logo-wrapper">
                <Image 
                  src="/casa_vtracer_transparent.svg" 
                  alt="Casa Mucho Más" 
                  width={140} 
                  height={70}
                  unoptimized
                  className="footer-logo-img"
                />
              </div>
              <p className="footer-desc">
                Tu tienda de artículos de bazar, hogar y novedades. Variedad en stock, atención personalizada y envíos coordinados a todo el país.
              </p>
              <div className="footer-socials">
                <a 
                  href="https://wa.me/5493472498510?text=Hola%20Casa%20Mucho%20M%C3%A1s%2C%20quisiera%20hacer%20una%20consulta" 
                  target="_blank" 
                  rel="noopener noreferrer" 
                  className="social-pill whatsapp"
                >
                  WhatsApp Directo
                </a>
                <a 
                  href="https://www.instagram.com/casamuchomas/" 
                  target="_blank" 
                  rel="noopener noreferrer" 
                  className="social-pill"
                >
                  Instagram
                </a>
              </div>
            </div>

            {/* Navigation */}
            <div className="footer-col">
              <h4 className="footer-heading">Navegación</h4>
              <ul className="footer-links">
                <li><Link href="/">Inicio</Link></li>
                <li><Link href="/productos">Catálogo Completo</Link></li>
                <li><Link href="/categorias">Categorías</Link></li>
                <li><Link href="/admin">Panel de Gestión</Link></li>
              </ul>
            </div>

            {/* Atención */}
            <div className="footer-col">
              <h4 className="footer-heading">Atención & Envíos</h4>
              <ul className="footer-links">
                <li><span><strong>15% OFF</strong> en Navidad (efectivo / transf.)</span></li>
                <li><span><strong>10% OFF</strong> en efectivo o transferencia</span></li>
                <li><span>España 181, Local 1</span></li>
                <li><span>Envíos a todo el país</span></li>
                <li><span>Pedidos por WhatsApp</span></li>
                <li><span>Todos los métodos de pago</span></li>
              </ul>
            </div>

            {/* Contacto directo */}
            <div className="footer-col newsletter-col">
              <h4 className="footer-heading">Contacto Rápido</h4>
              <p className="newsletter-text">
                ¿Tenés dudas sobre algún artículo o querés consultar disponibilidad de colores y modelos? Escribinos directamente al WhatsApp <strong>3472-498510</strong>.
              </p>
              <a 
                href="https://wa.me/5493472498510?text=Hola%20Casa%20Mucho%20M%C3%A1s%2C%20quisiera%20consultar%20por%20los%20art%C3%ADculos"
                target="_blank" 
                rel="noopener noreferrer"
                className="btn-primary"
                style={{ width: '100%', textAlign: 'center' }}
              >
                Escribir por WhatsApp (3472-498510)
              </a>
            </div>
          </div>

          <div className="container footer-bottom">
            <p className="footer-copy">
              © 2026 Casa Mucho Más. Catálogo y Tienda Online.
            </p>
            <div className="footer-bottom-badges">
              <span>España 181, Local 1</span>
              <span>•</span>
              <span>15% OFF Navidad • 10% OFF Efectivo / Transf.</span>
              <span>•</span>
              <span>Envíos a Todo el País</span>
            </div>
          </div>
        </footer>
      </body>
    </html>
  );
}
