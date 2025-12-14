import { useEffect, useState } from 'react';
import { productApi, supplierApi } from '../../services/api';
import type { Product, Supplier } from '../../types';
import Modal from '../../components/Modal';
import { MdEdit, MdDelete } from 'react-icons/md';
import './ProductList.css';

export default function ProductList() {
  const [products, setProducts] = useState<Product[]>([]);
  const [suppliers, setSuppliers] = useState<Supplier[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('');
  
  // Modal states
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [formData, setFormData] = useState<Product>({
    name: '',
    description: '',
    sku: '',
    price: 0,
    supplierId: undefined,
    category: '',
  });

  useEffect(() => {
    loadProducts();
    loadSuppliers();
  }, []);

  const loadProducts = async () => {
    try {
      setLoading(true);
      const response = await productApi.getAll();
      setProducts(response.data);
      setError(null);
    } catch (err) {
      setError('Erreur lors du chargement des produits');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const loadSuppliers = async () => {
    try {
      const response = await supplierApi.getActive();
      setSuppliers(response.data);
    } catch (err) {
      console.error('Erreur lors du chargement des fournisseurs', err);
    }
  };

  const handleDelete = async (id: number) => {
    if (!window.confirm('Êtes-vous sûr de vouloir supprimer ce produit ?')) return;
    
    try {
      await productApi.delete(id);
      loadProducts();
    } catch (err) {
      alert('Erreur lors de la suppression du produit');
      console.error(err);
    }
  };

  const handleSearch = async () => {
    if (!searchTerm) {
      loadProducts();
      return;
    }

    try {
      setLoading(true);
      const response = await productApi.search(searchTerm);
      setProducts(response.data);
      setError(null);
    } catch (err) {
      setError('Erreur lors de la recherche');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleCategoryFilter = async () => {
    if (!categoryFilter) {
      loadProducts();
      return;
    }

    try {
      setLoading(true);
      const response = await productApi.getByCategory(categoryFilter);
      setProducts(response.data);
      setError(null);
    } catch (err) {
      setError('Erreur lors du filtrage');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const openCreateModal = () => {
    setEditingProduct(null);
    setFormData({
      name: '',
      description: '',
      sku: '',
      price: 0,
      supplierId: undefined,
      category: '',
    });
    setIsModalOpen(true);
  };

  const openEditModal = (product: Product) => {
    setEditingProduct(product);
    setFormData(product);
    setIsModalOpen(true);
  };

  const closeModal = () => {
    setIsModalOpen(false);
    setEditingProduct(null);
    setFormData({
      name: '',
      description: '',
      sku: '',
      price: 0,
      supplierId: undefined,
      category: '',
    });
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    
    let processedValue: any = value;
    
    if (name === 'price') {
      processedValue = Number(value);
    } else if (name === 'supplierId') {
      processedValue = value === '' ? undefined : value;
    }
    
    setFormData(prev => ({
      ...prev,
      [name]: processedValue
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    try {
      // Créer une copie des données et retirer supplierId s'il n'est pas défini
      const payload = { ...formData };
      if (payload.supplierId === undefined || payload.supplierId === 0) {
        delete payload.supplierId;
      }
      
      if (editingProduct) {
        await productApi.update(editingProduct.id!, payload);
      } else {
        await productApi.create(payload);
      }
      closeModal();
      loadProducts();
    } catch (err) {
      alert('Erreur lors de l\'enregistrement du produit');
      console.error(err);
    }
  };

  const categories = [...new Set(products.map(p => p.category))];

  if (loading && products.length === 0) return <div className="loading">Chargement...</div>;
  if (error && products.length === 0) return <div className="error">{error}</div>;

  return (
    <div className="product-list">
      <div className="page-header">
        <h2>Gestion des Produits</h2>
      </div>

      <div className="filters">
        <div className="search-box">
          <input
            type="text"
            placeholder="Rechercher un produit..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            onKeyPress={(e) => e.key === 'Enter' && handleSearch()}
          />
          <button onClick={handleSearch} className="btn btn-secondary">
            Rechercher
          </button>
        </div>
        <div className="filter-box">
          <select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
          >
            <option value="">Toutes les catégories</option>
            {categories.map(cat => (
              <option key={cat} value={cat}>{cat}</option>
            ))}
          </select>
          <button onClick={handleCategoryFilter} className="btn btn-secondary">
            Filtrer
          </button>
          <button onClick={loadProducts} className="btn btn-secondary">
            Réinitialiser
          </button>
        </div>
      </div>

      <div className="table-container">
        <table>
          <thead>
            <tr>
              <th>SKU</th>
              <th>Nom</th>
              <th>Description</th>
              <th>Catégorie</th>
              <th>Prix</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {products.length === 0 ? (
              <tr>
                <td colSpan={6} className="no-data">Aucun produit trouvé</td>
              </tr>
            ) : (
              products.map((product) => (
                <tr key={product.id}>
                  <td>{product.sku}</td>
                  <td><strong>{product.name}</strong></td>
                  <td>{product.description}</td>
                  <td><span className="badge">{product.category}</span></td>
                  <td className="price">{product.price.toFixed(2)} €</td>
                  <td>
                    <div className="actions">
                      <button onClick={() => openEditModal(product)} className="btn btn-sm btn-warning">
                        <MdEdit /> Modifier
                      </button>
                      <button
                        onClick={() => handleDelete(product.id!)}
                        className="btn btn-sm btn-danger"
                      >
                        <MdDelete /> Supprimer
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Floating Action Button */}
      <button className="floating-btn" onClick={openCreateModal} title="Ajouter un produit">
        +
      </button>

      {/* Modal for Create/Edit */}
      <Modal
        isOpen={isModalOpen}
        onClose={closeModal}
        title={editingProduct ? 'Modifier le Produit' : 'Nouveau Produit'}
        size="large"
      >
        <form onSubmit={handleSubmit}>
          <div className="form-grid">
            <div className="form-group">
              <label htmlFor="sku">SKU *</label>
              <input
                type="text"
                id="sku"
                name="sku"
                value={formData.sku}
                onChange={handleChange}
                required
              />
            </div>

            <div className="form-group">
              <label htmlFor="name">Nom *</label>
              <input
                type="text"
                id="name"
                name="name"
                value={formData.name}
                onChange={handleChange}
                required
              />
            </div>

            <div className="form-group full-width">
              <label htmlFor="description">Description *</label>
              <textarea
                id="description"
                name="description"
                value={formData.description}
                onChange={handleChange}
                rows={3}
                required
              />
            </div>

            <div className="form-group">
              <label htmlFor="category">Catégorie *</label>
              <input
                type="text"
                id="category"
                name="category"
                value={formData.category}
                onChange={handleChange}
                required
              />
            </div>

            <div className="form-group">
              <label htmlFor="price">Prix (€) *</label>
              <input
                type="number"
                id="price"
                name="price"
                value={formData.price}
                onChange={handleChange}
                step="0.01"
                min="0"
                required
              />
            </div>

            <div className="form-group">
              <label htmlFor="supplierId">Fournisseur</label>
              <select
                id="supplierId"
                name="supplierId"
                value={formData.supplierId || ''}
                onChange={handleChange}
              >
                <option value="">Aucun fournisseur</option>
                {suppliers.map(supplier => (
                  <option key={supplier.id} value={supplier.id}>
                    {supplier.name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="form-actions">
            <button type="submit" className="btn btn-primary">
              {editingProduct ? '✔️ Modifier' : '✔️ Créer'}
            </button>
            <button type="button" onClick={closeModal} className="btn btn-secondary">
              ✕ Annuler
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
