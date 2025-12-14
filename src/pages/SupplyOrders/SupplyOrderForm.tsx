import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { supplyOrderApi, supplierApi, productApi } from '../../services/api';
import type { SupplyOrder, SupplyOrderItem, Supplier, Product, SupplyOrderStatus } from '../../types';
import '../Products/ProductForm.css';
import '../Orders/OrderForm.css';

export default function SupplyOrderForm() {
  const { id } = useParams();
  const navigate = useNavigate();
  const isEdit = !!id;

  const [suppliers, setSuppliers] = useState<Supplier[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [formData, setFormData] = useState<SupplyOrder>({
    orderNumber: `SUP-${Date.now()}`,
    supplierId: 0,
    orderDate: new Date().toISOString().split('T')[0],
    expectedDeliveryDate: '',
    status: 'PENDING',
    totalAmount: 0,
    items: [],
    notes: '',
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    loadSuppliers();
    loadProducts();
    if (isEdit) {
      loadSupplyOrder();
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

  const loadProducts = async () => {
    try {
      const response = await productApi.getAll();
      setProducts(response.data);
    } catch (err) {
      console.error('Erreur lors du chargement des produits', err);
    }
  };

  const loadSupplyOrder = async () => {
    try {
      setLoading(true);
      const response = await supplyOrderApi.getById(Number(id));
      setFormData(response.data);
    } catch (err) {
      setError('Erreur lors du chargement de la commande');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    console.log(name, value);
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const addItem = () => {
    setFormData(prev => ({
      ...prev,
      items: [...prev.items, { productId: 0, quantity: 1, unitPrice: 0 }]
    }));
  };

  const removeItem = (index: number) => {
    setFormData(prev => ({
      ...prev,
      items: prev.items.filter((_, i) => i !== index)
    }));
  };

  const updateItem = (index: number, field: keyof SupplyOrderItem, value: number) => {
    setFormData(prev => {
      const items = [...prev.items];
      items[index] = { ...items[index], [field]: value };

      const totalAmount = items.reduce((sum, item) => sum + (item.quantity * item.unitPrice), 0);

      return { ...prev, items, totalAmount };
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (formData.items.length === 0) {
      alert('Veuillez ajouter au moins un article');
      return;
    }

    try {
      setLoading(true);
      if (isEdit) {
        await supplyOrderApi.update(Number(id), formData);
      } else {
        await supplyOrderApi.create(formData);
      }
      navigate('/supply-orders');
    } catch (err) {
      setError('Erreur lors de l\'enregistrement');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  if (loading && isEdit) return <div className="loading">Chargement...</div>;

  return (
    <div className="product-form order-form">
      <div className="form-header">
        <h2>{isEdit ? 'Modifier la Commande' : 'Nouvelle Commande Fournisseur'}</h2>
        <button onClick={() => navigate('/supply-orders')} className="btn btn-secondary">
          Retour
        </button>
      </div>

      {error && <div className="error-message">{error}</div>}

      <form onSubmit={handleSubmit}>
        <h3>Informations Commande</h3>
        <div className="form-grid">
          <div className="form-group">
            <label htmlFor="orderNumber">N° Commande *</label>
            <input
              type="text"
              id="orderNumber"
              name="orderNumber"
              value={formData.orderNumber}
              onChange={handleChange}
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

          <div className="form-group">
            <label htmlFor="orderDate">Date Commande *</label>
            <input
              type="date"
              id="orderDate"
              name="orderDate"
              value={formData.orderDate}
              onChange={handleChange}
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="expectedDeliveryDate">Livraison Prévue *</label>
            <input
              type="date"
              id="expectedDeliveryDate"
              name="expectedDeliveryDate"
              value={formData.expectedDeliveryDate}
              onChange={handleChange}
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="status">Statut *</label>
            <select
              id="status"
              name="status"
              value={formData.status}
              onChange={handleChange}
              required
            >
              <option value="PENDING">En attente</option>
              <option value="CONFIRMED">Confirmée</option>
              <option value="DELIVERED">Livrée</option>
              <option value="CANCELLED">Annulée</option>
            </select>
          </div>

          <div className="form-group full-width">
            <label htmlFor="notes">Notes</label>
            <textarea
              id="notes"
              name="notes"
              value={formData.notes}
              onChange={handleChange}
              rows={2}
            />
          </div>
        </div>

        <h3>Articles</h3>
        <div className="items-section">
          {formData.items.map((item, index) => (
            <div key={index} className="item-row">
              <select
                value={item.productId}
                onChange={(e) => updateItem(index, 'productId', Number(e.target.value))}
                required
              >
                <option value="">Sélectionner un produit</option>
                {products.map(product => (
                  <option key={product.id} value={product.id}>
                    {product.name} ({product.sku})
                  </option>
                ))}
              </select>
              <input
                type="number"
                placeholder="Quantité"
                value={item.quantity}
                onChange={(e) => updateItem(index, 'quantity', Number(e.target.value))}
                min="1"
                required
              />
              <input
                type="number"
                placeholder="Prix unitaire"
                value={item.unitPrice}
                onChange={(e) => updateItem(index, 'unitPrice', Number(e.target.value))}
                step="0.01"
                min="0"
                required
              />
              <span className="item-total">{(item.quantity * item.unitPrice).toFixed(2)} €</span>
              <button type="button" onClick={() => removeItem(index)} className="btn btn-sm btn-danger">
                ✕
              </button>
            </div>
          ))}
          <button type="button" onClick={addItem} className="btn btn-secondary">
            + Ajouter un article
          </button>
        </div>

        <div className="order-summary">
          <div className="summary-row final">
            <span>Montant Total:</span>
            <strong className="final-amount">{formData.totalAmount.toFixed(2)} €</strong>
          </div>
        </div>

        <div className="form-actions">
          <button type="submit" className="btn btn-primary" disabled={loading}>
            {loading ? 'Enregistrement...' : isEdit ? 'Modifier' : 'Créer'}
          </button>
          <button type="button" onClick={() => navigate('/supply-orders')} className="btn btn-secondary">
            Annuler
          </button>
        </div>
      </form>
    </div>
  );
}
