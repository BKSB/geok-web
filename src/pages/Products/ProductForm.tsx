import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { productApi, supplierApi } from '../../services/api';
import type { Product, Supplier } from '../../types';
import './ProductForm.css';

export default function ProductForm() {
  const { id } = useParams();
  const navigate = useNavigate();
  const isEdit = !!id;

  const [suppliers, setSuppliers] = useState<Supplier[]>([]);
  const [categories, setCategories] = useState<string[]>([]);
  const [showNewCategory, setShowNewCategory] = useState(false);
  const [newCategoryInput, setNewCategoryInput] = useState('');
  const [formData, setFormData] = useState<Product>({
    name: '',
    description: '',
    sku: '',
    price: 0,
    supplierId: 0,
    category: '',
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    loadSuppliers();
    loadCategories();
    if (isEdit) {
      loadProduct();
    }
  }, [id]);

  const loadSuppliers = async () => {
    try {
      const response = await supplierApi.getActive();
      setSuppliers(response.data);
    } catch (err) {
      console.error('Erreur lors du chargement des fournisseurs', err);
    }
  };

  const loadCategories = async () => {
    try {
      const response = await productApi.getAll();
      const uniqueCategories = [...new Set(response.data.map(p => p.category).filter(Boolean))];
      setCategories(uniqueCategories.sort());
      console.log('Catégories chargées:', uniqueCategories);
    } catch (err) {
      console.error('Erreur lors du chargement des catégories', err);
    }
  };

  const loadProduct = async () => {
    try {
      setLoading(true);
      const response = await productApi.getById(Number(id));
      setFormData(response.data);
    } catch (err) {
      setError('Erreur lors du chargement du produit');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: name === 'price' || name === 'supplierId' ? Number(value) : value
    }));
  };

  const handleAddNewCategory = () => {
    if (newCategoryInput.trim() && !categories.includes(newCategoryInput.trim())) {
      const newCategory = newCategoryInput.trim();
      setCategories(prev => [...prev, newCategory].sort());
      setFormData(prev => ({ ...prev, category: newCategory }));
      setNewCategoryInput('');
      setShowNewCategory(false);
    }
  };

  const handleCancelNewCategory = () => {
    setNewCategoryInput('');
    setShowNewCategory(false);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    try {
      setLoading(true);
      if (isEdit) {
        await productApi.update(Number(id), formData);
      } else {
        await productApi.create(formData);
      }
      navigate('/products');
    } catch (err) {
      setError('Erreur lors de l\'enregistrement du produit');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  if (loading && isEdit) return <div className="loading">Chargement...</div>;

  return (
    <div className="product-form">
      <div className="form-header">
        <h2>{isEdit ? 'Modifier le Produit' : 'Nouveau Produit'}</h2>
        <button onClick={() => navigate('/products')} className="btn btn-secondary">
          Retour
        </button>
      </div>

      {error && <div className="error-message">{error}</div>}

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
            <div className="category-input-wrapper">
              {!showNewCategory ? (
                <>
                  <select
                    id="category"
                    name="category"
                    value={formData.category}
                    onChange={handleChange}
                    required
                  >
                    <option value="">Sélectionner une catégorie</option>
                    {categories.map(cat => (
                      <option key={cat} value={cat}>
                        {cat}
                      </option>
                    ))}
                  </select>
                  <button
                    type="button"
                    className="btn-add-category"
                    onClick={() => setShowNewCategory(true)}
                    title="Ajouter une nouvelle catégorie"
                  >
                    +
                  </button>
                </>
              ) : (
                <div className="new-category-input">
                  <input
                    type="text"
                    placeholder="Nouvelle catégorie"
                    value={newCategoryInput}
                    onChange={(e) => setNewCategoryInput(e.target.value)}
                    onKeyPress={(e) => e.key === 'Enter' && (e.preventDefault(), handleAddNewCategory())}
                    autoFocus
                  />
                  <button
                    type="button"
                    className="btn-confirm"
                    onClick={handleAddNewCategory}
                    title="Confirmer"
                  >
                    ✓
                  </button>
                  <button
                    type="button"
                    className="btn-cancel"
                    onClick={handleCancelNewCategory}
                    title="Annuler"
                  >
                    ✕
                  </button>
                </div>
              )}
            </div>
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
            <label htmlFor="supplierId">Fournisseur *</label>
            <select
              id="supplierId"
              name="supplierId"
              value={formData.supplierId}
              onChange={handleChange}
              required
            >
              <option value="">Sélectionner un fournisseur</option>
              {suppliers.map(supplier => (
                <option key={supplier.id} value={supplier.id}>
                  {supplier.name}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="form-actions">
          <button type="submit" className="btn btn-primary" disabled={loading}>
            {loading ? 'Enregistrement...' : isEdit ? 'Modifier' : 'Créer'}
          </button>
          <button type="button" onClick={() => navigate('/products')} className="btn btn-secondary">
            Annuler
          </button>
        </div>
      </form>
    </div>
  );
}
