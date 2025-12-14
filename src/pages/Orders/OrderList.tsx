import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { orderApi } from '../../services/api';
import type { Order, OrderStatus } from '../../types';
import { MdVisibility, MdCancel, MdAdd } from 'react-icons/md';
import '../Products/ProductList.css';
import './Orders.css';

export default function OrderList() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [statusFilter, setStatusFilter] = useState<string>('');

  useEffect(() => {
    loadOrders();
  }, []);

  const loadOrders = async () => {
    try {
      setLoading(true);
      const response = await orderApi.getAll();
      setOrders(response.data);
      setError(null);
    } catch (err) {
      setError('Erreur lors du chargement des commandes');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleStatusFilter = async () => {
    if (!statusFilter) {
      loadOrders();
      return;
    }

    try {
      setLoading(true);
      const response = await orderApi.getByStatus(statusFilter as OrderStatus);
      setOrders(response.data);
      setError(null);
    } catch (err) {
      setError('Erreur lors du filtrage');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleStatusChange = async (id: number, status: OrderStatus) => {
    try {
      await orderApi.updateStatus(id, status);
      loadOrders();
    } catch (err) {
      alert('Erreur lors de la mise à jour du statut');
      console.error(err);
    }
  };

  const handleCancel = async (id: number) => {
    if (!window.confirm('Êtes-vous sûr de vouloir annuler cette commande ?')) return;
    
    try {
      await orderApi.cancel(id);
      loadOrders();
    } catch (err) {
      alert('Erreur lors de l\'annulation');
      console.error(err);
    }
  };

  const getStatusClass = (status: string) => {
    switch (status) {
      case 'PENDING': return 'status-pending';
      case 'CONFIRMED': return 'status-confirmed';
      case 'SHIPPED': return 'status-shipped';
      case 'DELIVERED': return 'status-delivered';
      case 'CANCELLED': return 'status-cancelled';
      default: return '';
    }
  };

  if (loading) return <div className="loading">Chargement...</div>;
  if (error) return <div className="error">{error}</div>;

  return (
    <div className="product-list">
      <div className="page-header">
        <h2>Gestion des Commandes Client</h2>
        <Link to="/orders/new" className="btn btn-primary">
          <MdAdd /> Nouvelle Commande
        </Link>
      </div>

      <div className="filters">
        <div className="filter-box">
          <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
            <option value="">Tous les statuts</option>
            <option value="PENDING">En attente</option>
            <option value="CONFIRMED">Confirmée</option>
            <option value="SHIPPED">Expédiée</option>
            <option value="DELIVERED">Livrée</option>
            <option value="CANCELLED">Annulée</option>
          </select>
          <button onClick={handleStatusFilter} className="btn btn-secondary">
            Filtrer
          </button>
          <button onClick={loadOrders} className="btn btn-secondary">
            Réinitialiser
          </button>
        </div>
      </div>

      <div className="table-container">
        <table>
          <thead>
            <tr>
              <th>N° Commande</th>
              <th>Client</th>
              <th>Email</th>
              <th>Articles</th>
              <th>Montant Total</th>
              <th>Statut</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {orders.length === 0 ? (
              <tr>
                <td colSpan={7} className="no-data">Aucune commande trouvée</td>
              </tr>
            ) : (
              orders.map((order) => (
                <tr key={order.id}>
                  <td><strong>{order.orderNumber}</strong></td>
                  <td>{order.customerName}</td>
                  <td>{order.customerEmail}</td>
                  <td>{order.items.length} article(s)</td>
                  <td className="price">{order.finalAmount.toFixed(2)} €</td>
                  <td>
                    <select
                      value={order.status}
                      onChange={(e) => handleStatusChange(order.id!, e.target.value as OrderStatus)}
                      className={`status-select ${getStatusClass(order.status)}`}
                      disabled={order.status === 'CANCELLED' || order.status === 'DELIVERED'}
                    >
                      <option value="PENDING">En attente</option>
                      <option value="CONFIRMED">Confirmée</option>
                      <option value="SHIPPED">Expédiée</option>
                      <option value="DELIVERED">Livrée</option>
                      <option value="CANCELLED">Annulée</option>
                    </select>
                  </td>
                  <td>
                    <div className="actions">
                      <Link to={`/orders/${order.id}`} className="btn btn-sm btn-info">
                        <MdVisibility /> Détails
                      </Link>
                      {order.status !== 'CANCELLED' && order.status !== 'DELIVERED' && (
                        <button onClick={() => handleCancel(order.id!)} className="btn btn-sm btn-danger">
                          <MdCancel /> Annuler
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
