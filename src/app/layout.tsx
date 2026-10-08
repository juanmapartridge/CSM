import type { Metadata } from 'next';
import './globals.css';
import Header from './components/Header';
import Link from 'next/link';
import Image from 'next/image';

export const metadata: Metadata = {
  title: 'Casa Mucho Más | Bazar de Autor & Diseño de Interiores',
  description: 'Curaduría exclusiva de vajilla artesanal, aromas botánicos, iluminación y objetos para un hogar con alma, calidez y distinción.',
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
          href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,300;0,400;0,500;0,600;1,400;1,500&family=Plus+Jakarta+Sans:wght@300;400;500;600&display=swap" 
          rel="stylesheet" 
        />
      </head>
      <body>
        <Header />
        <main className="main-content">{children}</main>
        
        {/* Luxury Editorial Footer */}
        <footer className="luxury-footer">
          <div className="container footer-grid">
            <div className="footer-col brand-col">
              <div className="footer-logo-wrapper">
                <Image 
                  src="/images/logo.png" 
                  alt="Casa Mucho Más" 
                  width={90} 
                  height={90}
                  className="footer-logo-img"
                />
              </div>
              <p className="footer-desc">
                Objetos de autor pensados para vestir tu cotidianidad con nobleza, calidez y armonía. Un bazar contemporáneo con alma artesanal.
              </p>
              <div className="footer-socials">
                <span className="social-pill">Instagram</span>
                <span className="social-pill">Pinterest</span>
                <span className="social-pill">WhatsApp</span>
              </div>
            </div>

            <div className="footer-col">
              <h4 className="footer-heading">Navegación</h4>
              <ul className="footer-links">
                <li><Link href="/">Inicio</Link></li>
                <li><Link href="/productos">Colección Completa</Link></li>
                <li><Link href="/ofertas">Piezas Destacadas</Link></li>
                <li><Link href="/admin">Panel de Administración</Link></li>
              </ul>
            </div>

            <div className="footer-col">
              <h4 className="footer-heading">Espacios & Líneas</h4>
              <ul className="footer-links">
                <li><Link href="/productos">Mesa & Cocina Gourmet</Link></li>
                <li><Link href="/productos">Velas Botánicas & Aromas</Link></li>
                <li><Link href="/productos">Iluminación Cálida</Link></li>
                <li><Link href="/productos">Cerámica Escultórica</Link></li>
              </ul>
            </div>

            <div className="footer-col newsletter-col">
              <h4 className="footer-heading">El Club Casa M</h4>
              <p className="newsletter-text">Suscríbete para recibir lanzamientos de lotes limitados, catálogos estacionales e invitaciones privadas.</p>
              <form className="footer-newsletter-form" onSubmit={undefined}>
                <input 
                  type="email" 
                  placeholder="Tu correo electrónico..." 
                  className="newsletter-input" 
                  aria-label="Correo para newsletter"
                />
                <button type="button" className="newsletter-btn">Unirme</button>
              </form>
            </div>
          </div>

          <div className="container footer-bottom">
            <p className="footer-copy">© 2026 Casa Mucho Más. Todos los derechos reservados. Curaduría y diseño independiente.</p>
            <div className="footer-bottom-badges">
              <span>Diseño & Confort</span>
              <span>•</span>
              <span>Hecho con Dedicación</span>
            </div>
          </div>
        </footer>
      </body>
    </html>
  );
}
