import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { inventoryApi, productApi } from '../../services/api';
import type { Inventory, Product } from '../../types';
import '../Products/ProductForm.css';

export default function InventoryForm() {
  const { id } = useParams();
  const navigate = useNavigate();
  const isEdit = !!id;

  const [products, setProducts] = useState<Product[]>([]);
  const [formData, setFormData] = useState<Inventory>({
    productId: 0,
    quantityInStock: 0,
    minimumStock: 0,
    maximumStock: 0,
    reorderPoint: 0,
    location: '',
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    loadProducts();
    if (isEdit) {
      loadInventory();
    }
  }, [id]);

  const loadProducts = async () => {
    try {
      const response = await productApi.getAll();
      setProducts(response.data);
    } catch (err) {
      console.error('Erreur lors du chargement des produits', err);
    }
  };

  const loadInventory = async () => {
    try {
      setLoading(true);
      const response = await inventoryApi.getById(Number(id));
      setFormData(response.data);
    } catch (err) {
      setError('Erreur lors du chargement de l\'inventaire');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: name === 'location' ? value : Number(value)
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    try {
      setLoading(true);
      if (isEdit) {
        await inventoryApi.update(Number(id), formData);
      } else {
        await inventoryApi.create(formData);
      }
      navigate('/inventory');
    } catch (err) {
      setError('Erreur lors de l\'enregistrement');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  if (loading && isEdit) return <div className="loading">Chargement...</div>;

  return (
    <div className="product-form">
      <div className="form-header">
        <h2>{isEdit ? 'Modifier le Stock' : 'Ajouter au Stock'}</h2>
        <button onClick={() => navigate('/inventory')} className="btn btn-secondary">
          Retour
        </button>
      </div>

      {error && <div className="error-message">{error}</div>}

      <form onSubmit={handleSubmit}>
        <div className="form-grid">
          <div className="form-group">
            <label htmlFor="productId">Produit *</label>
            <select
              id="productId"
              name="productId"
              value={formData.productId}
              onChange={handleChange}
              required
              disabled={isEdit}
            >
              <option value="">Sélectionner un produit</option>
              {products.map(product => (
                <option key={product.id} value={product.id}>
                  {product.name} ({product.sku})
                </option>
              ))}
            </select>
          </div>

          <div className="form-group">
            <label htmlFor="location">Emplacement *</label>
            <input
              type="text"
              id="location"
              name="location"
              value={formData.location}
              onChange={handleChange}
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="quantityInStock">Quantité en Stock *</label>
            <input
              type="number"
              id="quantityInStock"
              name="quantityInStock"
              value={formData.quantityInStock}
              onChange={handleChange}
              min="0"
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="minimumStock">Stock Minimum *</label>
            <input
              type="number"
              id="minimumStock"
              name="minimumStock"
              value={formData.minimumStock}
              onChange={handleChange}
              min="0"
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="maximumStock">Stock Maximum *</label>
            <input
              type="number"
              id="maximumStock"
              name="maximumStock"
              value={formData.maximumStock}
              onChange={handleChange}
              min="0"
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="reorderPoint">Point de Commande *</label>
            <input
              type="number"
              id="reorderPoint"
              name="reorderPoint"
              value={formData.reorderPoint}
              onChange={handleChange}
              min="0"
              required
            />
          </div>
        </div>

        <div className="form-actions">
          <button type="submit" className="btn btn-primary" disabled={loading}>
            {loading ? 'Enregistrement...' : isEdit ? 'Modifier' : 'Créer'}
          </button>
          <button type="button" onClick={() => navigate('/inventory')} className="btn btn-secondary">
            Annuler
          </button>
        </div>
      </form>
    </div>
  );
}
