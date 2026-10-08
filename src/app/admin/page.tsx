"use client";

import { useState, useEffect, useRef } from 'react';
import Image from 'next/image';

interface Product {
  id: string;
  name: string;
  description: string;
  price: number;
  originalPrice?: number;
  stock: number;
  image: string;
  category: string;
  isPromotion: boolean;
}

export default function AdminPanel() {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [notification, setNotification] = useState<{ message: string; type: 'success' | 'error' } | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Form State
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    price: '',
    originalPrice: '',
    stock: '',
    image: '',
    category: 'Mesa & Cocina',
    isPromotion: false
  });

  useEffect(() => {
    fetchProducts();
  }, []);

  const showNotification = (message: string, type: 'success' | 'error' = 'success') => {
    setNotification({ message, type });
    setTimeout(() => setNotification(null), 4000);
  };

  const fetchProducts = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/products');
      const data = await res.json();
      setProducts(data);
    } catch (error) {
      console.error("Error fetching products", error);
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

  const handleEdit = (product: Product) => {
    setEditingProduct(product);
    setFormData({
      name: product.name,
      description: product.description,
      price: product.price.toString(),
      originalPrice: product.originalPrice ? product.originalPrice.toString() : '',
      stock: product.stock.toString(),
      image: product.image,
      category: product.category,
      isPromotion: product.isPromotion || false
    });
    window.scrollTo({ top: 300, behavior: 'smooth' });
  };

  const handleDelete = async (id: string, name: string) => {
    if (!confirm(`¿Eliminar definitivamente "${name}" del catálogo?`)) return;
    try {
      const res = await fetch(`/api/products?id=${id}`, { method: 'DELETE' });
      if (res.ok) {
        showNotification(`"${name}" ha sido eliminado`);
        fetchProducts();
      }
    } catch (error) {
      showNotification('Error al eliminar', 'error');
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    const payload = {
      ...formData,
      price: parseFloat(formData.price),
      originalPrice: formData.originalPrice ? parseFloat(formData.originalPrice) : undefined,
      stock: parseInt(formData.stock, 10),
    };

    try {
      if (editingProduct) {
        const res = await fetch('/api/products', {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ ...payload, id: editingProduct.id })
        });
        if (res.ok) {
          showNotification('Producto modificado con éxito');
        }
      } else {
        const res = await fetch('/api/products', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload)
        });
        if (res.ok) {
          showNotification('Nuevo producto añadido al catálogo');
        }
      }
      
      resetForm();
      fetchProducts();
    } catch (error) {
      showNotification('Error guardando el producto', 'error');
    }
  };

  const resetForm = () => {
    setEditingProduct(null);
    setFormData({
      name: '',
      description: '',
      price: '',
      originalPrice: '',
      stock: '',
      image: '',
      category: 'Mesa & Cocina',
      isPromotion: false
    });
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
          showNotification(`¡Backup cargado con éxito! Se importaron ${data.count} productos.`);
          fetchProducts();
        } else {
          showNotification(data.error || 'Error importando el archivo', 'error');
        }
      } catch (err) {
        showNotification('Archivo JSON inválido', 'error');
      }
    };
    reader.readAsText(file);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  // KPIs
  const totalStockCount = products.reduce((acc, p) => acc + (p.stock || 0), 0);
  const promoCount = products.filter(p => p.isPromotion).length;

  return (
    <div className="admin-container container">
      {/* Toast Notification */}
      {notification && (
        <div className={`admin-notification ${notification.type}`}>
          {notification.message}
        </div>
      )}

      {/* Header */}
      <div className="admin-header">
        <div>
          <span className="section-eyebrow">ESTUDIO DE GESTIÓN</span>
          <h1 className="admin-title">Panel de Control de Inventario</h1>
          <p className="admin-subtitle">
            Administra stock, precios de venta, piezas destacadas e integra backups de catálogo.
          </p>
        </div>

        {/* Backup Action Bar */}
        <div className="admin-backup-actions">
          <input 
            type="file" 
            ref={fileInputRef} 
            onChange={handleImportBackup} 
            accept=".json" 
            style={{ display: 'none' }} 
          />
          <button 
            type="button" 
            onClick={() => fileInputRef.current?.click()}
            className="btn-backup-import"
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path>
              <polyline points="17 8 12 3 7 8"></polyline>
              <line x1="12" y1="3" x2="12" y2="15"></line>
            </svg>
            Cargar Backup .JSON
          </button>
          
          <button 
            type="button" 
            onClick={handleExportBackup}
            className="btn-backup-export"
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path>
              <polyline points="7 10 12 15 17 10"></polyline>
              <line x1="12" y1="15" x2="12" y2="3"></line>
            </svg>
            Exportar Copia .JSON
          </button>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="kpi-grid">
        <div className="kpi-card">
          <span className="kpi-label">Productos Activos</span>
          <span className="kpi-value">{products.length}</span>
          <span className="kpi-hint">Líneas en catálogo</span>
        </div>
        <div className="kpi-card">
          <span className="kpi-label">Unidades en Stock</span>
          <span className="kpi-value">{totalStockCount}</span>
          <span className="kpi-hint">Disponibles en taller</span>
        </div>
        <div className="kpi-card">
          <span className="kpi-label">Piezas en Promoción</span>
          <span className="kpi-value">{promoCount}</span>
          <span className="kpi-hint">Con descuento activo</span>
        </div>
      </div>

      {/* Main Workspace Layout */}
      <div className="admin-layout">
        {/* Editor Form */}
        <section className="admin-form-panel">
          <div className="form-panel-header">
            <h3>{editingProduct ? 'Editar Pieza' : 'Ingresar Nueva Pieza'}</h3>
            {editingProduct && (
              <span className="editing-tag">Modificando ID: {editingProduct.id}</span>
            )}
          </div>

          <form onSubmit={handleSubmit} className="admin-form">
            <div className="form-group">
              <label>Nombre del Producto</label>
              <input 
                type="text" 
                required 
                name="name" 
                value={formData.name} 
                onChange={handleInputChange} 
                placeholder="Ej. Set Vajilla Mineral" 
              />
            </div>

            <div className="form-row">
              <div className="form-group">
                <label>Categoría</label>
                <select name="category" value={formData.category} onChange={handleInputChange}>
                  <option value="Mesa & Cocina">Mesa & Cocina</option>
                  <option value="Aromas & Velas">Aromas & Velas</option>
                  <option value="Decoración">Decoración</option>
                  <option value="Iluminación">Iluminación</option>
                  <option value="Textiles">Textiles</option>
                </select>
              </div>

              <div className="form-group">
                <label>Stock Disponible</label>
                <input 
                  type="number" 
                  min="0" 
                  required 
                  name="stock" 
                  value={formData.stock} 
                  onChange={handleInputChange} 
                  placeholder="Ej. 15" 
                />
              </div>
            </div>

            <div className="form-row">
              <div className="form-group">
                <label>Precio de Venta ($)</label>
                <input 
                  type="number" 
                  step="0.01" 
                  min="0" 
                  required 
                  name="price" 
                  value={formData.price} 
                  onChange={handleInputChange} 
                  placeholder="Ej. 85.00" 
                />
              </div>

              <div className="form-group">
                <label>Precio Anterior (Opcional $)</label>
                <input 
                  type="number" 
                  step="0.01" 
                  min="0" 
                  name="originalPrice" 
                  value={formData.originalPrice} 
                  onChange={handleInputChange} 
                  placeholder="Tachar si hay oferta" 
                />
              </div>
            </div>

            <div className="form-group">
              <label>URL de la Fotografía</label>
              <input 
                type="text" 
                required 
                name="image" 
                value={formData.image} 
                onChange={handleInputChange} 
                placeholder="/images/product5.jpg" 
              />
              <span className="input-tip">Puedes utilizar rutas locales como /images/product5.jpg o enlaces web HTTPS.</span>
            </div>

            {formData.image && (
              <div className="form-image-preview">
                <span>Vista previa:</span>
                <img src={formData.image} alt="Preview" onError={(e) => { (e.target as HTMLElement).style.display = 'none'; }} />
              </div>
            )}

            <div className="form-group">
              <label>Descripción / Detalles Artesanales</label>
              <textarea 
                required 
                rows={3} 
                name="description" 
                value={formData.description} 
                onChange={handleInputChange} 
                placeholder="Describe el material, medidas y acabado de la pieza..." 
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
                <span className="checkbox-custom"></span>
                <span>Destacar en sección de Ofertas & Promociones</span>
              </label>
            </div>

            <div className="form-buttons">
              <button type="submit" className="btn-primary" style={{ width: '100%' }}>
                {editingProduct ? 'Actualizar Producto' : 'Publicar Producto'}
              </button>
              {editingProduct && (
                <button type="button" onClick={resetForm} className="btn-cancel">
                  Cancelar Edición
                </button>
              )}
            </div>
          </form>
        </section>

        {/* Inventory List */}
        <section className="admin-inventory-panel">
          <div className="inventory-header">
            <h3>Catálogo en Tiempo Real ({products.length})</h3>
            <span className="inventory-subtitle">Cambios reflejados al instante</span>
          </div>

          {loading ? (
            <div className="inventory-loading">Actualizando datos...</div>
          ) : (
            <div className="inventory-items-list">
              {products.map(p => (
                <div key={p.id} className="inventory-item-card">
                  <div className="item-thumbnail">
                    <img src={p.image} alt={p.name} onError={(e) => { (e.target as HTMLImageElement).src = '/images/product5.jpg'; }} />
                  </div>
                  
                  <div className="item-main-info">
                    <div className="item-category-tag">{p.category}</div>
                    <h4 className="item-name">{p.name}</h4>
                    <p className="item-desc-snippet">{p.description}</p>
                    
                    <div className="item-meta-strip">
                      <span className="item-price-tag">${p.price.toFixed(2)}</span>
                      {p.originalPrice && (
                        <span className="item-old-price-tag">${p.originalPrice.toFixed(2)}</span>
                      )}
                      <span className={`stock-pill ${p.stock <= 5 ? 'low' : ''}`}>
                        Stock: {p.stock}
                      </span>
                      {p.isPromotion && (
                        <span className="promo-pill">Oferta</span>
                      )}
                    </div>
                  </div>

                  <div className="item-actions">
                    <button 
                      type="button" 
                      onClick={() => handleEdit(p)} 
                      className="btn-action-edit"
                      title="Editar"
                    >
                      Editar
                    </button>
                    <button 
                      type="button" 
                      onClick={() => handleDelete(p.id, p.name)} 
                      className="btn-action-delete"
                      title="Eliminar"
                    >
                      Eliminar
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
