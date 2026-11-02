"use client";

import { useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import { STORE_CATEGORIES } from '@/lib/categories';

interface Product {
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
  isPromotion: boolean;
}

export default function AdminPanel() {
  // Authentication State
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(false);
  const [isCheckingAuth, setIsCheckingAuth] = useState<boolean>(true);
  const [passwordInput, setPasswordInput] = useState<string>('');
  const [showPassword, setShowPassword] = useState<boolean>(false);
  const [authError, setAuthError] = useState<string>('');
  const [rememberDevice, setRememberDevice] = useState<boolean>(true);
  const [showChangePassModal, setShowChangePassModal] = useState<boolean>(false);

  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [notification, setNotification] = useState<{ message: string; type: 'success' | 'error' } | null>(null);
  const [uploadingImage, setUploadingImage] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  
  const backupFileInputRef = useRef<HTMLInputElement>(null);
  const multiPhotoInputRef = useRef<HTMLInputElement>(null);
  const slotPhotoRef0 = useRef<HTMLInputElement>(null);
  const slotPhotoRef1 = useRef<HTMLInputElement>(null);
  const slotPhotoRef2 = useRef<HTMLInputElement>(null);

  // Form State
  const [formData, setFormData] = useState({
    code: '',
    name: '',
    description: '',
    category: 'COCINA',
    subcategory: '',
    brand: 'CASA M',
    price: '',
    originalPrice: '',
    stock: '',
    image: '',
    images: ['', '', ''] as string[],
    isPromotion: false
  });

  // Check saved authentication on mount
  useEffect(() => {
    const checkAuthStatus = async () => {
      try {
        const res = await fetch('/api/auth');
        const data = await res.json();
        if (data.authenticated) {
          setIsAuthenticated(true);
        }
      } catch (e) {
        console.error('Error al verificar sesión:', e);
      } finally {
        setIsCheckingAuth(false);
      }
    };
    checkAuthStatus();
  }, []);

  // Fetch products only once authenticated
  useEffect(() => {
    if (isAuthenticated) {
      fetchProducts();
    }
  }, [isAuthenticated]);

  const showNotification = (message: string, type: 'success' | 'error' = 'success') => {
    setNotification({ message, type });
    setTimeout(() => setNotification(null), 4500);
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleanInput = passwordInput.trim();
    if (!cleanInput) return;

    try {
      const res = await fetch('/api/auth', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ password: cleanInput })
      });
      const data = await res.json();

      if (res.ok && data.success) {
        setIsAuthenticated(true);
        setAuthError('');
        setPasswordInput('');
        showNotification('Bienvenido al Panel de Autogestión');
      } else {
        setAuthError(data.error || 'Contraseña incorrecta. Por favor verificá los datos ingresados.');
      }
    } catch (err) {
      setAuthError('Error de conexión al autenticar. Intentá nuevamente.');
    }
  };

  const handleLogout = async () => {
    try {
      await fetch('/api/auth', { method: 'DELETE' });
    } catch (e) {}
    setIsAuthenticated(false);
    setPasswordInput('');
    showNotification('Sesión finalizada');
  };

  const fetchProducts = async () => {
    setLoading(true);
    try {
      const res = await fetch(`/api/products?t=${Date.now()}`, {
        cache: 'no-store',
        headers: {
          'Cache-Control': 'no-store, no-cache',
          'Pragma': 'no-cache'
        }
      });
      const data = await res.json();
      if (Array.isArray(data)) {
        setProducts(data);
      }
    } catch (error) {
      console.error("Error cargando productos", error);
      showNotification('Error al cargar productos', 'error');
    }
    setLoading(false);
  };

  const handleInputChange = (e: any) => {
    const { name, value, type, checked } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));
  };

  // Optimización y compresión rápida en cliente para que las fotos suban al instante
  const compressImageFile = async (file: File, maxDimension = 1400, quality = 0.85): Promise<File> => {
    if (!file.type.startsWith('image/') || file.type === 'image/svg+xml' || file.type === 'image/gif') {
      return file;
    }
    return new Promise((resolve) => {
      const reader = new FileReader();
      reader.onload = (e) => {
        const img = new (window as any).Image();
        img.onload = () => {
          let width = img.width;
          let height = img.height;
          if (width > maxDimension || height > maxDimension) {
            if (width > height) {
              height = Math.round((height * maxDimension) / width);
              width = maxDimension;
            } else {
              width = Math.round((width * maxDimension) / height);
              height = maxDimension;
            }
          }
          const canvas = document.createElement('canvas');
          canvas.width = width;
          canvas.height = height;
          const ctx = canvas.getContext('2d');
          if (!ctx) return resolve(file);
          ctx.drawImage(img, 0, 0, width, height);
          canvas.toBlob(
            (blob) => {
              if (!blob) return resolve(file);
              const cleanFileName = file.name.replace(/\.[^.]+$/, '') + '.jpg';
              const optimizedFile = new File([blob], cleanFileName, {
                type: 'image/jpeg',
                lastModified: Date.now(),
              });
              resolve(optimizedFile);
            },
            'image/jpeg',
            quality
          );
        };
        img.onerror = () => resolve(file);
        img.src = e.target?.result as string;
      };
      reader.onerror = () => resolve(file);
      reader.readAsDataURL(file);
    });
  };

  // Subida de múltiples fotos simultáneas (hasta 3)
  const handleBatchPhotoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    setUploadingImage(true);
    const data = new FormData();
    const count = Math.min(files.length, 3);
    for (let i = 0; i < count; i++) {
      const optimized = await compressImageFile(files[i]);
      data.append('files', optimized);
    }

    try {
      const res = await fetch('/api/upload', {
        method: 'POST',
        body: data
      });
      const result = await res.json();

      if (res.ok && result.urls && result.urls.length > 0) {
        setFormData(prev => {
          const updated = [...prev.images];
          result.urls.forEach((u: string, idx: number) => {
            if (idx < 3) updated[idx] = u;
          });
          const firstAvailable = updated.find(Boolean) || result.urls[0] || '';
          return {
            ...prev,
            images: updated,
            image: firstAvailable
          };
        });
        showNotification(`${result.urls.length} fotos subidas con éxito`);
      } else {
        showNotification(result.error || 'Error al subir las fotos', 'error');
      }
    } catch (err) {
      showNotification('Error al conectar con el servidor', 'error');
    }
    setUploadingImage(false);
    if (multiPhotoInputRef.current) multiPhotoInputRef.current.value = '';
  };

  // Subida de foto individual a un slot específico (0, 1 o 2)
  const handleSlotPhotoUpload = async (slotIndex: number, e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploadingImage(true);
    const optimized = await compressImageFile(file);
    const data = new FormData();
    data.append('file', optimized);

    try {
      const res = await fetch('/api/upload', {
        method: 'POST',
        body: data
      });
      const result = await res.json();

      if (res.ok && result.url) {
        setFormData(prev => {
          const updated = [...prev.images];
          updated[slotIndex] = result.url;
          const firstAvailable = updated.find(Boolean) || result.url;
          return {
            ...prev,
            images: updated,
            image: slotIndex === 0 ? result.url : (updated[0] || firstAvailable)
          };
        });
        showNotification(`Foto ${slotIndex + 1} subida con éxito`);
      } else {
        showNotification(result.error || 'Error al subir la foto', 'error');
      }
    } catch (err) {
      showNotification('Error al conectar con el servidor', 'error');
    }
    setUploadingImage(false);
    if (slotIndex === 0 && slotPhotoRef0.current) slotPhotoRef0.current.value = '';
    if (slotIndex === 1 && slotPhotoRef1.current) slotPhotoRef1.current.value = '';
    if (slotIndex === 2 && slotPhotoRef2.current) slotPhotoRef2.current.value = '';
  };

  const handleSlotUrlChange = (slotIndex: number, url: string) => {
    setFormData(prev => {
      const updated = [...prev.images];
      updated[slotIndex] = url;
      const firstAvailable = updated.find(Boolean) || '';
      return {
        ...prev,
        images: updated,
        image: slotIndex === 0 ? url : (updated[0] || firstAvailable)
      };
    });
  };

  const handleRemoveSlotPhoto = (slotIndex: number) => {
    setFormData(prev => {
      const updated = [...prev.images];
      updated[slotIndex] = '';
      const firstAvailable = updated.find(Boolean) || '';
      return {
        ...prev,
        images: updated,
        image: firstAvailable
      };
    });
  };

  const handleMakeCoverPhoto = (slotIndex: number) => {
    setFormData(prev => {
      const target = prev.images[slotIndex];
      if (!target) return prev;
      const updated = [...prev.images];
      const oldCover = updated[0];
      updated[0] = target;
      updated[slotIndex] = oldCover;
      return {
        ...prev,
        images: updated,
        image: target
      };
    });
    showNotification('Foto establecida como portada principal');
  };

  const handleEdit = (product: Product) => {
    setEditingProduct(product);
    const loadedImages: string[] = (Array.isArray(product.images) && product.images.length > 0)
      ? [...product.images.map(img => (img || '').trim()).filter(Boolean)]
      : (product.image && product.image.trim() ? [product.image.trim()] : []);
    while (loadedImages.length < 3) {
      loadedImages.push('');
    }
    const primaryImg = loadedImages[0] || product.image || '';
    setFormData({
      code: product.code || '',
      name: product.name,
      description: product.description || '',
      category: product.category || 'COCINA',
      subcategory: product.subcategory || '',
      brand: product.brand || 'CASA M',
      price: product.price ? product.price.toString() : '',
      originalPrice: product.originalPrice ? product.originalPrice.toString() : '',
      stock: (typeof product.qty !== 'undefined' ? product.qty : product.stock || 0).toString(),
      image: primaryImg,
      images: [loadedImages[0] || primaryImg, loadedImages[1] || '', loadedImages[2] || ''],
      isPromotion: product.isPromotion || false
    });
    window.scrollTo({ top: 320, behavior: 'smooth' });
  };

  const handleDelete = async (id: string, name: string) => {
    if (!confirm(`¿Eliminar definitivamente "${name}"?`)) return;
    try {
      const res = await fetch(`/api/products?id=${id}`, { method: 'DELETE' });
      if (res.ok) {
        showNotification(`"${name}" ha sido eliminado`);
        setProducts(prev => prev.filter(p => p.id !== id));
        fetchProducts();
      }
    } catch (error) {
      showNotification('Error al eliminar', 'error');
    }
  };

  // Ajuste rápido de stock (+1 / -1) desde la lista
  const handleQuickStockChange = async (product: Product, delta: number) => {
    const currentStock = typeof product.qty !== 'undefined' ? product.qty : product.stock || 0;
    const newStock = Math.max(0, currentStock + delta);

    try {
      const res = await fetch('/api/products', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...product, stock: newStock, qty: newStock })
      });
      if (res.ok) {
        setProducts(prev => prev.map(p => p.id === product.id ? { ...p, stock: newStock, qty: newStock } : p));
      }
    } catch (err) {
      showNotification('Error actualizando stock', 'error');
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    const stockVal = parseInt(formData.stock, 10) || 0;
    const cleanImages = (formData.images || []).map(img => (img || '').trim()).filter(Boolean).slice(0, 3);
    const primaryPhoto = cleanImages[0] || (formData.image && formData.image.trim()) || '/images/bazar_cutlery.jpg';
    const finalImages = cleanImages.length > 0 ? cleanImages : [primaryPhoto];

    const payload = {
      ...formData,
      image: primaryPhoto,
      images: finalImages,
      price: parseFloat(formData.price) || 0,
      originalPrice: formData.originalPrice ? parseFloat(formData.originalPrice) : undefined,
      stock: stockVal,
      qty: stockVal,
    };

    try {
      if (editingProduct) {
        const res = await fetch('/api/products', {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ ...payload, id: editingProduct.id })
        });
        if (res.ok) {
          const updatedProduct = await res.json().catch(() => null);
          const finalItem = updatedProduct || { ...payload, id: editingProduct.id };
          // Actualización optimista inmediata en la lista en pantalla
          setProducts(prev => prev.map(p => p.id === editingProduct.id ? { ...p, ...finalItem } : p));
          showNotification('Artículo modificado con éxito');
        } else {
          const errData = await res.json().catch(() => ({}));
          showNotification(errData.error || 'Error al modificar el artículo', 'error');
          return;
        }
      } else {
        const res = await fetch('/api/products', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload)
        });
        if (res.ok) {
          const newProduct = await res.json().catch(() => null);
          if (newProduct) {
            setProducts(prev => [newProduct, ...prev]);
          }
          showNotification('Nuevo artículo agregado al catálogo');
        } else {
          const errData = await res.json().catch(() => ({}));
          showNotification(errData.error || 'Error al crear el artículo', 'error');
          return;
        }
      }
      
      resetForm();
      await fetchProducts();
    } catch (error) {
      showNotification('Error guardando el artículo', 'error');
    }
  };

  const resetForm = () => {
    setEditingProduct(null);
    setFormData({
      code: '',
      name: '',
      description: '',
      category: 'COCINA',
      subcategory: '',
      brand: 'CASA M',
      price: '',
      originalPrice: '',
      stock: '',
      image: '',
      images: ['', '', ''],
      isPromotion: false
    });
    if (slotPhotoRef0.current) slotPhotoRef0.current.value = '';
    if (slotPhotoRef1.current) slotPhotoRef1.current.value = '';
    if (slotPhotoRef2.current) slotPhotoRef2.current.value = '';
    if (multiPhotoInputRef.current) multiPhotoInputRef.current.value = '';
  };

  // Backup handlers
  const handleExportBackup = () => {
    window.location.href = '/api/backup';
  };

  const handleImportBackup = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = async (event) => {
      try {
        const jsonContent = JSON.parse(event.target?.result as string);
        const res = await fetch('/api/backup', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(jsonContent)
        });
        const data = await res.json();
        if (res.ok) {
          showNotification(`¡Stock cargado con éxito! Se importaron ${data.count} artículos.`);
          fetchProducts();
        } else {
          showNotification(data.error || 'Error importando el archivo', 'error');
        }
      } catch (err) {
        showNotification('El archivo no es un JSON válido', 'error');
      }
    };
    reader.readAsText(file);
    if (backupFileInputRef.current) backupFileInputRef.current.value = '';
  };

  // Filtrado de la lista en admin
  const filteredProducts = products.filter(p => {
    const q = searchTerm.toLowerCase().trim();
    if (!q) return true;
    return (
      p.name.toLowerCase().includes(q) ||
      (p.code && p.code.toLowerCase().includes(q)) ||
      (p.category && p.category.toLowerCase().includes(q))
    );
  });

  // KPIs
  const totalStockCount = products.reduce((acc, p) => acc + (typeof p.qty !== 'undefined' ? p.qty : p.stock || 0), 0);
  const outOfStockCount = products.filter(p => (typeof p.qty !== 'undefined' ? p.qty : p.stock || 0) <= 0).length;

  // Verificando autenticación inicial
  if (isCheckingAuth) {
    return (
      <div className="admin-loading-container">
        <div className="admin-spinner"></div>
        <p>Verificando acceso a Autogestión...</p>
      </div>
    );
  }

  // Pantalla de Login protegida por contraseña
  if (!isAuthenticated) {
    return (
      <div className="admin-auth-wrapper">
        <div className="admin-auth-card">
          <div className="admin-auth-header">
            <div className="auth-logo-badge">
              <img 
                src="/casa_vtracer_transparent.svg" 
                alt="Casa Mucho Más" 
                className="auth-logo-img"
              />
            </div>
            <span className="section-eyebrow">ACCESO EXCLUSIVO</span>
            <h1 className="auth-title">Panel de Autogestión</h1>
            <p className="auth-subtitle">
              Ingresá la contraseña para gestionar el catálogo de bazar, fotos, precios y stock.
            </p>
          </div>

          <form onSubmit={handleLogin} className="auth-form">
            <div className="auth-field">
              <label htmlFor="admin-password">Contraseña de Acceso</label>
              <div className="auth-input-group">
                <input 
                  id="admin-password"
                  type={showPassword ? 'text' : 'password'} 
                  value={passwordInput} 
                  onChange={(e) => {
                    setPasswordInput(e.target.value);
                    if (authError) setAuthError('');
                  }} 
                  placeholder="Escribí la contraseña..."
                  autoComplete="current-password"
                  autoFocus
                  required
                  className="auth-input"
                />
                <button 
                  type="button" 
                  onClick={() => setShowPassword(!showPassword)} 
                  className="btn-toggle-eye"
                  aria-label={showPassword ? 'Ocultar contraseña' : 'Ver contraseña'}
                  title={showPassword ? 'Ocultar contraseña' : 'Ver contraseña'}
                >
                  {showPassword ? (
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24"></path>
                      <line x1="1" y1="1" x2="23" y2="23"></line>
                    </svg>
                  ) : (
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"></path>
                      <circle cx="12" cy="12" r="3"></circle>
                    </svg>
                  )}
                </button>
              </div>

              {authError && (
                <div className="auth-error-banner">
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <circle cx="12" cy="12" r="10"></circle>
                    <line x1="12" y1="8" x2="12" y2="12"></line>
                    <line x1="12" y1="16" x2="12.01" y2="16"></line>
                  </svg>
                  <span>{authError}</span>
                </div>
              )}
            </div>

            <div className="auth-options">
              <label className="auth-remember-label">
                <input 
                  type="checkbox" 
                  checked={rememberDevice} 
                  onChange={(e) => setRememberDevice(e.target.checked)} 
                />
                <span>Recordar sesión en este celular / dispositivo</span>
              </label>
            </div>

            <button type="submit" className="btn-primary auth-btn-submit">
              <span>Ingresar a Autogestión</span>
              <span className="btn-arrow">→</span>
            </button>
          </form>

          <div className="auth-helper-strip">
            <div className="helper-hint">
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <circle cx="12" cy="12" r="10"></circle>
                <line x1="12" y1="16" x2="12" y2="12"></line>
                <line x1="12" y1="8" x2="12.01" y2="8"></line>
              </svg>
            </div>
            <Link href="/" className="auth-back-link">
              ← Volver al sitio público
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="admin-container container">
      {/* Toast Notification */}
      {notification && (
        <div className={`admin-notification ${notification.type}`}>
          {notification.message}
        </div>
      )}

      {/* Top Admin User Bar */}
      <div className="admin-user-bar">
        <div className="admin-user-status">
          <span className="status-dot"></span>
          <span className="status-label">Autogestión Activa</span>
          <span className="status-badge">Dueña / Vendedora</span>
        </div>
        <div className="admin-user-actions">
          <button 
            type="button" 
            onClick={() => setShowChangePassModal(true)} 
            className="btn-user-action"
            title="Cambiar contraseña de acceso"
          >
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M21 2l-2 2m-2-2l2 2M3 13l2-2m-2 2l2 2m7-9l7 7-3 3-7-7 3-3z"></path>
              <circle cx="7.5" cy="16.5" r="4.5"></circle>
            </svg>
            <span>Cambiar Clave</span>
          </button>
          <Link href="/" className="btn-user-action" title="Ver la tienda como cliente">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"></path>
              <circle cx="12" cy="12" r="3"></circle>
            </svg>
            <span>Ver Tienda</span>
          </Link>
          <button 
            type="button" 
            onClick={handleLogout} 
            className="btn-user-logout"
            title="Cerrar sesión"
          >
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"></path>
              <polyline points="16 17 21 12 16 7"></polyline>
              <line x1="21" y1="12" x2="9" y2="12"></line>
            </svg>
            <span>Salir</span>
          </button>
        </div>
      </div>

      {/* Header */}
      <div className="admin-header">
        <div>
          <span className="section-eyebrow">PANEL DE GESTIÓN</span>
          <h1 className="admin-title">Inventario & Catálogo de Bazar</h1>
          <p className="admin-subtitle">
            Cargá artículos, actualizá fotos desde tu dispositivo y administrá precios y stock para la vendedora y clientes.
          </p>
        </div>

        {/* Backup Action Bar */}
        <div className="admin-backup-actions">
          <input 
            type="file" 
            ref={backupFileInputRef} 
            onChange={handleImportBackup} 
            accept=".json" 
            style={{ display: 'none' }} 
          />
          <button 
            type="button" 
            onClick={() => backupFileInputRef.current?.click()}
            className="btn-backup-import"
            title="Importar archivo JSON de stock"
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path>
              <polyline points="17 8 12 3 7 8"></polyline>
              <line x1="12" y1="3" x2="12" y2="15"></line>
            </svg>
            <strong>Subir Backup .JSON</strong>
          </button>
          
          <button 
            type="button" 
            onClick={handleExportBackup}
            className="btn-backup-export"
            title="Descargar copia del stock actual"
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path>
              <polyline points="7 10 12 15 17 10"></polyline>
              <line x1="12" y1="15" x2="12" y2="3"></line>
            </svg>
            Descargar .JSON
          </button>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="kpi-grid">
        <div className="kpi-card">
          <span className="kpi-label">Artículos Registrados</span>
          <span className="kpi-value">{products.length}</span>
          <span className="kpi-hint">Variedades en catálogo</span>
        </div>
        <div className="kpi-card">
          <span className="kpi-label">Stock Total</span>
          <span className="kpi-value">{totalStockCount}</span>
          <span className="kpi-hint">Unidades disponibles</span>
        </div>
        <div className="kpi-card">
          <span className="kpi-label">Artículos Sin Stock</span>
          <span className="kpi-value" style={{ color: outOfStockCount > 0 ? '#C0392B' : 'inherit' }}>
            {outOfStockCount}
          </span>
          <span className="kpi-hint">Para reposición</span>
        </div>
      </div>

      {/* Main Workspace Layout */}
      <div className="admin-layout">
        {/* Editor Form */}
        <section className="admin-form-panel">
          <div className="form-panel-header">
            <h3>{editingProduct ? 'Editar Artículo' : 'Nuevo Artículo de Bazar'}</h3>
            {editingProduct && (
              <span className="editing-tag">Cód: {editingProduct.code || editingProduct.id}</span>
            )}
          </div>

          <form onSubmit={handleSubmit} className="admin-form">
            <div className="form-row">
              <div className="form-group">
                <label>Código Interno (SKU / Taller)</label>
                <input 
                  type="text" 
                  name="code" 
                  value={formData.code} 
                  onChange={handleInputChange} 
                  placeholder="Ej. BZ-101" 
                />
              </div>

              <div className="form-group">
                <label>Categoría</label>
                <select name="category" value={formData.category} onChange={handleInputChange}>
                  {STORE_CATEGORIES.map(cat => (
                    <option key={cat} value={cat}>{cat}</option>
                  ))}
                </select>
              </div>
            </div>

            <div className="form-group">
              <label>Nombre del Producto *</label>
              <input 
                type="text" 
                required 
                name="name" 
                value={formData.name} 
                onChange={handleInputChange} 
                placeholder="Ej. Set Vajilla Arenisca (16 piezas)" 
              />
            </div>

            <div className="form-row">
              <div className="form-group">
                <label>Subcategoría (opcional)</label>
                <input 
                  type="text" 
                  name="subcategory" 
                  value={formData.subcategory} 
                  onChange={handleInputChange} 
                  placeholder="Ej. Vajilla, Cubertería, Jarrones" 
                />
              </div>

              <div className="form-group">
                <label>Marca / Fabricante</label>
                <input 
                  type="text" 
                  name="brand" 
                  value={formData.brand} 
                  onChange={handleInputChange} 
                  placeholder="Ej. CASA M" 
                />
              </div>
            </div>

            <div className="form-row">
              <div className="form-group">
                <label>Precio en Pesos ($) *</label>
                <input 
                  type="number" 
                  step="1" 
                  min="0" 
                  required 
                  name="price" 
                  value={formData.price} 
                  onChange={handleInputChange} 
                  placeholder="Ej. 68000" 
                />
              </div>

              <div className="form-group">
                <label>Unidades en Stock *</label>
                <input 
                  type="number" 
                  min="0" 
                  required 
                  name="stock" 
                  value={formData.stock} 
                  onChange={handleInputChange} 
                  placeholder="Ej. 12" 
                />
              </div>
            </div>

            <div className="form-group">
              <label>Precio Anterior (Opcional $ para mostrar oferta tachada)</label>
              <input 
                type="number" 
                step="1" 
                min="0" 
                name="originalPrice" 
                value={formData.originalPrice} 
                onChange={handleInputChange} 
                placeholder="Tachar si hay descuento" 
              />
            </div>

            {/* SECCIÓN DE FOTOS: HASTA 3 FOTOS POR PRODUCTO */}
            <div className="form-group photo-upload-box multi-photos-admin-box">
              <div className="multi-photos-header">
                <div>
                  <label className="multi-photos-title">Fotografías del Artículo (Hasta 3 fotos)</label>
                  <p className="multi-photos-subtitle">
                    Podés subir hasta 3 fotos para que el cliente las vea en la galería agrandada del producto.
                  </p>
                </div>
                {/* Botón rápido para subir múltiples fotos a la vez */}
                <input 
                  type="file" 
                  ref={multiPhotoInputRef} 
                  onChange={handleBatchPhotoUpload} 
                  accept="image/*" 
                  multiple
                  style={{ display: 'none' }} 
                />
                <button 
                  type="button" 
                  onClick={() => multiPhotoInputRef.current?.click()}
                  className="btn-upload-photo batch-upload-btn"
                  disabled={uploadingImage}
                  title="Seleccioná hasta 3 fotos a la vez desde tu galería o PC"
                >
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <rect x="3" y="3" width="18" height="18" rx="2" ry="2"></rect>
                    <circle cx="8.5" cy="8.5" r="1.5"></circle>
                    <polyline points="21 15 16 10 5 21"></polyline>
                  </svg>
                  <span>{uploadingImage ? 'Subiendo fotos...' : 'Subir hasta 3 Fotos a la vez'}</span>
                </button>
              </div>

              {/* 3 Slots de fotos */}
              <div className="photos-slots-grid">
                {[0, 1, 2].map((slotIdx) => {
                  const currentUrl = formData.images[slotIdx] || (slotIdx === 0 ? formData.image : '');
                  const slotLabel = slotIdx === 0 ? 'Foto 1 (Principal / Portada)' : slotIdx === 1 ? 'Foto 2 (Ángulo / Detalle)' : 'Foto 3 (Ambientada / Medidas)';
                  const slotRef = slotIdx === 0 ? slotPhotoRef0 : slotIdx === 1 ? slotPhotoRef1 : slotPhotoRef2;

                  return (
                    <div key={slotIdx} className={`photo-slot-card ${currentUrl ? 'has-image' : 'empty'}`}>
                      <div className="slot-card-header">
                        <span className="slot-title">{slotLabel}</span>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                          {slotIdx > 0 && currentUrl && (
                            <button
                              type="button"
                              onClick={() => handleMakeCoverPhoto(slotIdx)}
                              title="Definir esta foto como portada principal"
                              style={{
                                background: 'rgba(217, 119, 6, 0.12)',
                                border: '1px solid rgba(217, 119, 6, 0.3)',
                                borderRadius: '6px',
                                color: '#b45309',
                                fontSize: '0.72rem',
                                fontWeight: 600,
                                padding: '2px 7px',
                                cursor: 'pointer'
                              }}
                            >
                              ⭐ Portada
                            </button>
                          )}
                          {currentUrl && (
                            <button
                              type="button"
                              className="btn-slot-remove"
                              onClick={() => handleRemoveSlotPhoto(slotIdx)}
                              title="Eliminar foto"
                            >
                              ✕ Quitar
                            </button>
                          )}
                        </div>
                      </div>

                      {/* Vista previa o placeholder */}
                      <div className="slot-preview-box">
                        {currentUrl ? (
                          <img 
                            src={currentUrl} 
                            alt={`Foto ${slotIdx + 1}`}
                            className="slot-img-preview"
                            onError={(e) => { (e.target as HTMLElement).style.opacity = '0.4'; }} 
                          />
                        ) : (
                          <div className="slot-empty-placeholder">
                            <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" style={{ opacity: 0.4, marginBottom: '4px' }}>
                              <path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z"></path>
                              <circle cx="12" cy="13" r="4"></circle>
                            </svg>
                            <span className="placeholder-text">Sin foto</span>
                          </div>
                        )}
                      </div>

                      {/* Botón de subida individual para este slot */}
                      <div className="slot-actions">
                        <input 
                          type="file" 
                          ref={slotRef} 
                          onChange={(e) => handleSlotPhotoUpload(slotIdx, e)} 
                          accept="image/*" 
                          style={{ display: 'none' }} 
                        />
                        <button 
                          type="button" 
                          onClick={() => slotRef.current?.click()}
                          className="btn-slot-upload"
                          disabled={uploadingImage}
                        >
                          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                            <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path>
                            <polyline points="17 8 12 3 7 8"></polyline>
                            <line x1="12" y1="3" x2="12" y2="15"></line>
                          </svg>
                          <span>{currentUrl ? 'Cambiar Foto' : 'Subir Foto'}</span>
                        </button>
                      </div>

                      {/* Input de URL directa */}
                      <div className="slot-url-input-wrap">
                        <input 
                          type="text" 
                          value={currentUrl} 
                          onChange={(e) => handleSlotUrlChange(slotIdx, e.target.value)} 
                          placeholder="o pegá ruta o URL"
                          className="slot-url-field"
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="form-group">
              <label>Descripción corta / detalles del producto</label>
              <textarea 
                rows={2}
                name="description" 
                value={formData.description} 
                onChange={handleInputChange} 
                placeholder="Ej. Set completo de platos y tazas para 4 personas..." 
                className="admin-textarea"
              />
            </div>

            <div className="form-checkbox-group">
              <label className="checkbox-label">
                <input 
                  type="checkbox" 
                  name="isPromotion" 
                  checked={formData.isPromotion} 
                  onChange={handleInputChange} 
                />
                <span>Marcar como SALE (Oferta Destacada)</span>
              </label>
            </div>

            <div className="form-buttons">
              <button type="submit" className="btn-primary" style={{ width: '100%' }}>
                {editingProduct ? 'Guardar Cambios' : 'Publicar en Catálogo'}
              </button>
              {editingProduct && (
                <button type="button" onClick={resetForm} className="btn-cancel" style={{ marginTop: '8px', width: '100%' }}>
                  Cancelar Edición
                </button>
              )}
            </div>
          </form>
        </section>

        {/* Inventory List */}
        <section className="admin-inventory-panel">
          <div className="inventory-header">
            <div>
              <h3>Inventario Activo ({filteredProducts.length} de {products.length})</h3>
              <span className="inventory-subtitle">Control de stock y precios en tiempo real</span>
            </div>

            {/* Quick search in admin list */}
            <div className="admin-search-box">
              <input 
                type="text" 
                placeholder="Buscar por nombre, código..." 
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="admin-search-input"
              />
            </div>
          </div>

          {loading ? (
            <div className="inventory-loading">Cargando inventario...</div>
          ) : filteredProducts.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '30px', color: 'var(--text-subtle)' }}>
              No se encontraron artículos con ese filtro.
            </div>
          ) : (
            <div className="inventory-items-list">
              {filteredProducts.map(p => {
                const stockQty = typeof p.qty !== 'undefined' ? p.qty : p.stock || 0;
                return (
                  <div key={p.id} className="inventory-item-card">
                    <div className="item-thumbnail">
                      <img 
                        src={p.image || (Array.isArray(p.images) && p.images[0]) || '/images/bazar_cutlery.jpg'} 
                        alt={p.name} 
                        onError={(e) => { (e.target as HTMLImageElement).src = '/images/bazar_cutlery.jpg'; }} 
                      />
                    </div>

                    <div className="item-main-info">
                      <div className="item-category-tag">
                        {p.category}
                        {p.code ? ` • Cód: ${p.code}` : ''}
                      </div>
                      <h4 className="item-name">{p.name}</h4>
                      
                      <div className="item-meta-strip">
                        <span className="item-price-tag">
                          ${Math.round(p.price).toLocaleString('es-AR')}
                        </span>
                        {p.originalPrice && (
                          <span className="item-old-price-tag">
                            ${Math.round(p.originalPrice).toLocaleString('es-AR')}
                          </span>
                        )}
                        
                        {/* Quick stock stepper */}
                        <div className="quick-stock-stepper">
                          <button 
                            type="button" 
                            onClick={() => handleQuickStockChange(p, -1)}
                            title="Restar 1 de stock"
                          >
                            –
                          </button>
                          <span className={`stock-pill ${stockQty === 0 ? 'low' : ''}`}>
                            Stock: {stockQty}
                          </span>
                          <button 
                            type="button" 
                            onClick={() => handleQuickStockChange(p, 1)}
                            title="Sumar 1 de stock"
                          >
                            +
                          </button>
                        </div>

                        {p.isPromotion && (
                          <span className="promo-pill">SALE</span>
                        )}
                      </div>
                    </div>

                    <div className="item-actions">
                      <button 
                        type="button" 
                        onClick={() => handleEdit(p)} 
                        className="btn-action-edit"
                        title="Editar artículo"
                      >
                        Editar
                      </button>
                      <button 
                        type="button" 
                        onClick={() => handleDelete(p.id, p.name)} 
                        className="btn-action-delete"
                        title="Eliminar artículo"
                      >
                        Eliminar
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>
      </div>

      {/* Modal de información de seguridad y cambio de clave */}
      {showChangePassModal && (
        <div className="admin-modal-backdrop" onClick={() => setShowChangePassModal(false)}>
          <div className="admin-modal-card" onClick={(e) => e.stopPropagation()} style={{ maxWidth: '520px' }}>
            <div className="modal-header">
              <h3>Seguridad y Contraseña de Acceso</h3>
              <button 
                type="button" 
                onClick={() => setShowChangePassModal(false)}
                className="btn-modal-close"
                title="Cerrar ventana"
              >
                ✕
              </button>
            </div>
            <div className="modal-form" style={{ gap: '1.25rem' }}>
              <div style={{
                background: 'rgba(34, 197, 94, 0.08)',
                border: '1px solid rgba(34, 197, 94, 0.25)',
                borderRadius: '10px',
                padding: '1rem',
                display: 'flex',
                gap: '0.75rem',
                alignItems: 'flex-start'
              }}>
                <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#22c55e" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ flexShrink: 0, marginTop: '2px' }}>
                  <rect x="3" y="11" width="18" height="11" rx="2" ry="2"></rect>
                  <path d="M7 11V7a5 5 0 0 1 10 0v4"></path>
                </svg>
                <div>
                  <strong style={{ display: 'block', color: 'var(--csm-text-primary, #1e293b)', marginBottom: '0.25rem' }}>
                    Máxima Privacidad Activada
                  </strong>
                  <p style={{ margin: 0, fontSize: '0.875rem', color: 'var(--csm-text-secondary, #64748b)', lineHeight: 1.5 }}>
                    Tu contraseña ya <strong>no está escrita en el código</strong> ni es visible para visitantes. Está protegida por el servidor y cookies seguras.
                  </p>
                </div>
              </div>

              <div style={{ fontSize: '0.9rem', lineHeight: 1.6, color: 'var(--csm-text-primary, #334155)' }}>
                <p style={{ marginBottom: '0.75rem' }}>
                  <strong>¿Cómo cambiar la contraseña en producción (Vercel)?</strong>
                </p>
                <ol style={{ paddingLeft: '1.25rem', margin: 0, display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                  <li>Entrá a tu panel de <strong>Vercel</strong> en el proyecto <code>CSM</code>.</li>
                  <li>Andá a <strong>Settings</strong> → <strong>Environment Variables</strong>.</li>
                  <li>Creá o editá la variable <code>ADMIN_PASSWORD</code> con la clave que vos quieras.</li>
                  <li>¡Listo! Tu nueva contraseña se actualiza de forma 100% privada sin tocar el código.</li>
                </ol>
              </div>

              <div className="modal-actions" style={{ justifyContent: 'flex-end', marginTop: '0.5rem' }}>
                <button 
                  type="button" 
                  onClick={() => setShowChangePassModal(false)} 
                  className="btn-primary"
                  style={{ width: '100%' }}
                >
                  Entendido
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
