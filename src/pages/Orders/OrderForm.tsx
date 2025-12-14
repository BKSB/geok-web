import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { orderApi, productApi } from '../../services/api';
import type { Order, OrderItem, Product } from '../../types';
import '../Products/ProductForm.css';
import './OrderForm.css';

export default function OrderForm() {
  const { id } = useParams();
  const navigate = useNavigate();
  const isEdit = !!id;

  const [products, setProducts] = useState<Product[]>([]);
  const [formData, setFormData] = useState<Order>({
    orderNumber: `ORD-${Date.now()}`,
    customerName: '',
    customerEmail: '',
    customerPhone: '',
    shippingAddress: '',
    status: 'PENDING',
    totalAmount: 0,
    discount: 0,
    finalAmount: 0,
    items: [],
    notes: '',
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    loadProducts();
    if (isEdit) {
      loadOrder();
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

  const loadOrder = async () => {
    try {
      setLoading(true);
      const response = await orderApi.getById(Number(id));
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
    setFormData(prev => ({
      ...prev,
      [name]: name === 'discount' ? Number(value) : value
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

  const updateItem = (index: number, field: keyof OrderItem, value: number) => {
    setFormData(prev => {
      const items = [...prev.items];
      items[index] = { ...items[index], [field]: value };

      if (field === 'productId') {
        const product = products.find(p => p.id === value);
        if (product) {
          items[index].unitPrice = product.price;
        }
      }

      const totalAmount = items.reduce((sum, item) => sum + (item.quantity * item.unitPrice), 0);
      const finalAmount = totalAmount - (prev.discount || 0);

      return { ...prev, items, totalAmount, finalAmount };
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
        await orderApi.update(Number(id), formData);
      } else {
        await orderApi.create(formData);
      }
      navigate('/orders');
    } catch (err) {
      setError('Erreur lors de l\'enregistrement de la commande');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  if (loading && isEdit) return <div className="loading">Chargement...</div>;

  return (
    <div className="product-form order-form">
      <div className="form-header">
        <h2>{isEdit ? 'Modifier la Commande' : 'Nouvelle Commande'}</h2>
        <button onClick={() => navigate('/orders')} className="btn btn-secondary">
          Retour
        </button>
      </div>

      {error && <div className="error-message">{error}</div>}

      <form onSubmit={handleSubmit}>
        <h3>Informations Client</h3>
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
            <label htmlFor="customerName">Nom Client *</label>
            <input
              type="text"
              id="customerName"
              name="customerName"
              value={formData.customerName}
              onChange={handleChange}
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="customerEmail">Email *</label>
            <input
              type="email"
              id="customerEmail"
              name="customerEmail"
              value={formData.customerEmail}
              onChange={handleChange}
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="customerPhone">Téléphone *</label>
            <input
              type="tel"
              id="customerPhone"
              name="customerPhone"
              value={formData.customerPhone}
              onChange={handleChange}
              required
            />
          </div>

          <div className="form-group full-width">
            <label htmlFor="shippingAddress">Adresse de Livraison *</label>
            <input
              type="text"
              id="shippingAddress"
              name="shippingAddress"
              value={formData.shippingAddress}
              onChange={handleChange}
              required
            />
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
                    {product.name} - {product.price.toFixed(2)} €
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
          <div className="summary-row">
            <span>Total:</span>
            <strong>{formData.totalAmount.toFixed(2)} €</strong>
          </div>
          <div className="summary-row">
            <label htmlFor="discount">Remise:</label>
            <input
              type="number"
              id="discount"
              name="discount"
              value={formData.discount}
              onChange={(e) => {
                const discount = Number(e.target.value);
                setFormData(prev => ({
                  ...prev,
                  discount,
                  finalAmount: prev.totalAmount - discount
                }));
              }}
              step="0.01"
              min="0"
              style={{ width: '120px' }}
            />
            <span>€</span>
          </div>
          <div className="summary-row final">
            <span>Montant Final:</span>
            <strong className="final-amount">{formData.finalAmount.toFixed(2)} €</strong>
          </div>
        </div>

        <div className="form-actions">
          <button type="submit" className="btn btn-primary" disabled={loading}>
            {loading ? 'Enregistrement...' : isEdit ? 'Modifier' : 'Créer'}
          </button>
          <button type="button" onClick={() => navigate('/orders')} className="btn btn-secondary">
            Annuler
          </button>
        </div>
      </form>
    </div>
  );
}
