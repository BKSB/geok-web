import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { inventoryApi, productApi } from '../../services/api';
import type { AdjustmentType, Inventory, Product } from '../../types';
import '../Products/ProductForm.css';

export default function StockAdjustment() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [inventory, setInventory] = useState<Inventory | null>(null);
  const [product, setProduct] = useState<Product | null>(null);
  const [quantity, setQuantity] = useState<number>(0);
  const [adjustmentType, setAdjustmentType] = useState<AdjustmentType>('RESTOCK');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    loadInventory();
  }, [id]);

  const loadInventory = async () => {
    try {
      setLoading(true);
      const invResponse = await inventoryApi.getById(Number(id));
      setInventory(invResponse.data);

      const prodResponse = await productApi.getById(invResponse.data.productId);
      setProduct(prodResponse.data);
    } catch (err) {
      setError('Erreur lors du chargement');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!inventory) return;

    try {
      setLoading(true);
      await inventoryApi.adjustStock(inventory.productId, quantity, adjustmentType);
      navigate('/inventory');
    } catch (err) {
      setError('Erreur lors de l\'ajustement du stock');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  if (loading && !inventory) return <div className="loading">Chargement...</div>;

  return (
    <div className="product-form">
      <div className="form-header">
        <h2>Ajuster le Stock</h2>
        <button onClick={() => navigate('/inventory')} className="btn btn-secondary">
          Retour
        </button>
      </div>

      {error && <div className="error-message">{error}</div>}

      {inventory && product && (
        <div style={{ marginBottom: '2rem', padding: '1rem', background: '#f8f9fa', borderRadius: '4px' }}>
          <h3 style={{ marginTop: 0 }}>Produit: {product.name}</h3>
          <p><strong>SKU:</strong> {product.sku}</p>
          <p><strong>Quantité actuelle:</strong> {inventory.quantityInStock}</p>
          <p><strong>Emplacement:</strong> {inventory.location}</p>
        </div>
      )}

      <form onSubmit={handleSubmit}>
        <div className="form-grid">
          <div className="form-group">
            <label htmlFor="adjustmentType">Type d'Ajustement *</label>
            <select
              id="adjustmentType"
              value={adjustmentType}
              onChange={(e) => setAdjustmentType(e.target.value as AdjustmentType)}
              required
            >
              <option value="RESTOCK">Réapprovisionnement</option>
              <option value="SALE">Vente</option>
              <option value="DAMAGE">Dommage</option>
              <option value="RETURN">Retour</option>
            </select>
          </div>

          <div className="form-group">
            <label htmlFor="quantity">Quantité *</label>
            <input
              type="number"
              id="quantity"
              value={quantity}
              onChange={(e) => setQuantity(Number(e.target.value))}
              min="1"
              required
            />
          </div>

          {inventory && (
            <div className="form-group full-width" style={{ padding: '1rem', background: '#e7f3ff', borderRadius: '4px' }}>
              <strong>Nouvelle quantité estimée:</strong>{' '}
              {adjustmentType === 'RESTOCK' || adjustmentType === 'RETURN'
                ? inventory.quantityInStock + quantity
                : inventory.quantityInStock - quantity}
            </div>
          )}
        </div>

        <div className="form-actions">
          <button type="submit" className="btn btn-primary" disabled={loading}>
            {loading ? 'Ajustement...' : 'Ajuster le Stock'}
          </button>
          <button type="button" onClick={() => navigate('/inventory')} className="btn btn-secondary">
            Annuler
          </button>
        </div>
      </form>
    </div>
  );
}
