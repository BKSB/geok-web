import { useEffect, useState } from 'react';
import { supplyOrderApi, supplierApi, productApi } from '../../services/api';
import type { SupplyOrder, SupplyOrderStatus, Supplier, Product } from '../../types';
import Modal from '../../components/Modal';
import { MdEdit, MdLocalShipping, MdDelete, MdAdd } from 'react-icons/md';
import '../Products/ProductList.css';
import '../Orders/Orders.css';

export default function SupplyOrderList() {
  const [supplyOrders, setSupplyOrders] = useState<SupplyOrder[]>([]);
  const [suppliers, setSuppliers] = useState<Map<number, Supplier>>(new Map());
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [statusFilter, setStatusFilter] = useState<string>('');
  
  // Modal states
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingOrder, setEditingOrder] = useState<SupplyOrder | null>(null);
  const [formData, setFormData] = useState<any>({
    supplierId: '',
    orderDate: new Date().toISOString().split('T')[0],
    expectedDeliveryDate: new Date().toISOString().split('T')[0],
    items: [] as any[],
  });

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      setLoading(true);
      const ordersResponse = await supplyOrderApi.getAll();
      setSupplyOrders(ordersResponse.data);

      const suppliersResponse = await supplierApi.getAll();
      const supplierMap = new Map();
      suppliersResponse.data.forEach(s => supplierMap.set(s.id!, s));
      setSuppliers(supplierMap);
      
      const productsResponse = await productApi.getAll();
      setProducts(productsResponse.data);
      
      setError(null);
    } catch (err) {
      setError('Erreur lors du chargement des approvisionnements');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleStatusFilter = async () => {
    if (!statusFilter) {
      loadData();
      return;
    }

    try {
      setLoading(true);
      const response = await supplyOrderApi.getByStatus(statusFilter as SupplyOrderStatus);
      setSupplyOrders(response.data);
      setError(null);
    } catch (err) {
      setError('Erreur lors du filtrage');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleDeliver = async (id: number) => {
    const deliveryDate = new Date().toISOString().split('T')[0];
    
    try {
      await supplyOrderApi.deliver(id, deliveryDate);
      loadData();
    } catch (err) {
      alert('Erreur lors de la livraison');
      console.error(err);
    }
  };
  
  const handleDelete = async (id: number) => {
    if (!window.confirm('Êtes-vous sûr de vouloir supprimer cet approvisionnement ?')) return;
    
    try {
      await supplyOrderApi.delete(id);
      loadData();
    } catch (err) {
      alert('Erreur lors de la suppression');
      console.error(err);
    }
  };
  
  const openCreateModal = () => {
    setEditingOrder(null);
    setFormData({
      supplierId: '',
      orderDate: new Date().toISOString().split('T')[0],
      expectedDeliveryDate: new Date().toISOString().split('T')[0],
      items: [],
    });
    setIsModalOpen(true);
  };

  const openEditModal = (order: SupplyOrder) => {
    setEditingOrder(order);
    setFormData({
      supplierId: order.supplierId,
      orderDate: order.orderDate,
      expectedDeliveryDate: order.expectedDeliveryDate,
      items: order.items,
    });
    setIsModalOpen(true);
  };

  const closeModal = () => {
    setIsModalOpen(false);
    setEditingOrder(null);
    setFormData({
      supplierId: '',
      orderDate: new Date().toISOString().split('T')[0],
      expectedDeliveryDate: new Date().toISOString().split('T')[0],
      items: [],
    });
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleAddItem = () => {
    setFormData(prev => ({
      ...prev,
      items: [...prev.items, { productId: 0, quantity: 1, unitPrice: 0 }]
    }));
  };

  const handleRemoveItem = (index: number) => {
    setFormData(prev => ({
      ...prev,
      items: prev.items.filter((_, i) => i !== index)
    }));
  };

  const handleItemChange = (index: number, field: string, value: any) => {
    setFormData(prev => ({
      ...prev,
      items: prev.items.map((item, i) => 
        i === index ? { ...item, [field]: field === 'productId'? value : Number(value) } : item
      )
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (formData.items.length === 0) {
      alert('Veuillez ajouter au moins un article');
      return;
    }
    
    try {
      const payload = {
        supplierId: Number(formData.supplierId),
        orderDate: formData.orderDate,
        expectedDeliveryDate: formData.expectedDeliveryDate,
        items: formData.items
      };

      if (editingOrder) {
        await supplyOrderApi.update(editingOrder.id!, payload);
      } else {
        await supplyOrderApi.create(payload);
      }
      closeModal();
      loadData();
    } catch (err) {
      alert('Erreur lors de l\'enregistrement de l\'approvisionnement');
      console.error(err);
    }
  };

  const getStatusClass = (status: string) => {
    switch (status) {
      case 'PENDING': return 'status-pending';
      case 'CONFIRMED': return 'status-confirmed';
      case 'DELIVERED': return 'status-delivered';
      case 'CANCELLED': return 'status-cancelled';
      default: return '';
    }
  };

  if (loading) return <div className="loading">Chargement...</div>;
  if (error) return <div className="error">{error}</div>;

  return (
    <>
    <div className="product-list">
      <div className="page-header">
        <h2>Gestion des Approvisionnements</h2>
      </div>

      <div className="filters">
        <div className="filter-box">
          <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
            <option value="">Tous les statuts</option>
            <option value="PENDING">En attente</option>
            <option value="CONFIRMED">Confirmée</option>
            <option value="DELIVERED">Livrée</option>
            <option value="CANCELLED">Annulée</option>
          </select>
          <button onClick={handleStatusFilter} className="btn btn-secondary">
            Filtrer
          </button>
          <button onClick={loadData} className="btn btn-secondary">
            Réinitialiser
          </button>
        </div>
      </div>

      <div className="table-container">
        <table>
          <thead>
            <tr>
              <th>N° Commande</th>
              <th>Fournisseur</th>
              <th>Date Commande</th>
              <th>Livraison Prévue</th>
              <th>Articles</th>
              <th>Montant</th>
              <th>Statut</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {supplyOrders.length === 0 ? (
              <tr>
                <td colSpan={8} className="no-data">Aucune commande d'approvisionnement trouvée</td>
              </tr>
            ) : (
              supplyOrders.map((order) => (
                <tr key={order.id}>
                  <td><strong>{order.orderNumber}</strong></td>
                  <td>{suppliers.get(order.supplierId)?.name || `Fournisseur #${order.supplierId}`}</td>
                  <td>{new Date(order.orderDate).toLocaleDateString()}</td>
                  <td>{new Date(order.expectedDeliveryDate).toLocaleDateString()}</td>
                  <td>{order.items.length} article(s)</td>
                  <td className="price">{order.totalAmount.toFixed(2)} €</td>
                  <td>
                    <span className={`badge ${getStatusClass(order.status)}`}>
                      {order.status}
                    </span>
                  </td>
                  <td>
                    <div className="actions">
                      <button onClick={() => openEditModal(order)} className="btn btn-sm btn-warning">
                        <MdEdit /> Modifier
                      </button>
                      {order.status === 'CONFIRMED' && (
                        <button onClick={() => handleDeliver(order.id!)} className="btn btn-sm btn-info">
                          <MdLocalShipping /> Livrer
                        </button>
                      )}
                      <button onClick={() => handleDelete(order.id!)} className="btn btn-sm btn-danger">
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
    </div>
    
    {/* Floating Action Button */}
    <button className="fab" onClick={openCreateModal} title="Nouvel Approvisionnement">
      +
    </button>

    {/* Modal de création/édition */}
    <Modal isOpen={isModalOpen} onClose={closeModal} title={editingOrder ? 'Modifier l\'Approvisionnement' : 'Nouvel Approvisionnement'} size="large">
      <form onSubmit={handleSubmit}>
        <div className="form-grid">
          <div className="form-group full-width">
            <label htmlFor="supplierId">Fournisseur *</label>
            <select
              id="supplierId"
              name="supplierId"
              value={formData.supplierId || ''}
              onChange={handleChange}
              required
            >
              <option value="">Sélectionner un fournisseur</option>
              {Array.from(suppliers.values()).map(supplier => (
                <option key={supplier.id} value={supplier.id}>
                  {supplier.name}
                </option>
              ))}
            </select>
          </div>

          <div className="form-group">
            <label htmlFor="orderDate">Date de Commande *</label>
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
        </div>

        <div className="form-group full-width" style={{ marginTop: '1.5rem' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
            <label style={{ margin: 0 }}>Articles *</label>
            <button type="button" onClick={handleAddItem} className="btn btn-sm btn-primary">
              <MdAdd /> Ajouter un article
            </button>
          </div>

          {formData.items.length === 0 ? (
            <p style={{ color: 'rgba(0,0,0,0.54)', textAlign: 'center', padding: '1rem' }}>
              Aucun article ajouté. Cliquez sur "Ajouter un article" pour commencer.
            </p>
          ) : (
            <div style={{ maxHeight: '300px', overflowY: 'auto' }}>
              {formData.items.map((item, index) => (
                <div key={index} style={{ display: 'grid', gridTemplateColumns: '2fr 1fr 1fr auto', gap: '0.75rem', marginBottom: '0.75rem', alignItems: 'end' }}>
                  <div className="form-group" style={{ margin: 0 }}>
                    <label>Produit</label>
                    <select
                      value={item.productId}
                      onChange={(e) => handleItemChange(index, 'productId', e.target.value)}
                      required
                    >
                      <option value="">Sélectionner un produit</option>
                      {products.map(product => (
                        <option key={product.id} value={product.id}>
                          {product.name}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="form-group" style={{ margin: 0 }}>
                    <label>Quantité</label>
                    <input
                      type="number"
                      value={item.quantity}
                      onChange={(e) => handleItemChange(index, 'quantity', e.target.value)}
                      min="1"
                      required
                    />
                  </div>

                  <div className="form-group" style={{ margin: 0 }}>
                    <label>Prix Unitaire</label>
                    <input
                      type="number"
                      value={item.unitPrice}
                      onChange={(e) => handleItemChange(index, 'unitPrice', e.target.value)}
                      step="0.01"
                      min="0"
                      required
                    />
                  </div>

                  <button
                    type="button"
                    onClick={() => handleRemoveItem(index)}
                    className="btn btn-sm btn-danger"
                    style={{ marginBottom: '0' }}
                  >
                    <MdDelete />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="form-actions">
          <button type="submit" className="btn btn-primary">
            {editingOrder ? 'Modifier' : 'Créer'}
          </button>
          <button type="button" onClick={closeModal} className="btn btn-secondary">
            Annuler
          </button>
        </div>
      </form>
    </Modal>
    </>
  );
}
