import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { productApi, orderApi, supplyOrderApi, inventoryApi, supplierApi } from '../../services/api';
import { MdAdd } from 'react-icons/md';
import './Dashboard.css';

export default function Dashboard() {
  const [stats, setStats] = useState({
    totalProducts: 0,
    totalSuppliers: 0,
    totalOrders: 0,
    totalSupplyOrders: 0,
    lowStockItems: 0,
    outOfStockItems: 0,
    pendingOrders: 0,
    pendingSupplyOrders: 0,
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadDashboardData();
  }, []);

  const loadDashboardData = async () => {
    try {
      setLoading(true);
      
      const [products, suppliers, orders, supplyOrders, lowStock, outOfStock] = await Promise.all([
        productApi.getAll(),
        supplierApi.getAll(),
        orderApi.getAll(),
        supplyOrderApi.getAll(),
        inventoryApi.getLowStock(),
        inventoryApi.getOutOfStock(),
      ]);

      const pendingOrders = orders.data.filter(o => o.status === 'PENDING').length;
      const pendingSupplyOrders = supplyOrders.data.filter(o => o.status === 'PENDING').length;

      setStats({
        totalProducts: products.data.length,
        totalSuppliers: suppliers.data.length,
        totalOrders: orders.data.length,
        totalSupplyOrders: supplyOrders.data.length,
        lowStockItems: lowStock.data.length,
        outOfStockItems: outOfStock.data.length,
        pendingOrders,
        pendingSupplyOrders,
      });
    } catch (err) {
      console.error('Erreur lors du chargement du tableau de bord', err);
    } finally {
      setLoading(false);
    }
  };

  if (loading) return <div className="loading">Chargement...</div>;

  return (
    <div className="dashboard">
      <h2>Tableau de Bord</h2>
      
      <div className="stats-grid">
        <div className="stat-card primary">
          <div className="stat-icon">📦</div>
          <div className="stat-content">
            <h3>{stats.totalProducts}</h3>
            <p>Produits</p>
          </div>
          <Link to="/products" className="stat-link">Voir →</Link>
        </div>

        <div className="stat-card success">
          <div className="stat-icon">🏢</div>
          <div className="stat-content">
            <h3>{stats.totalSuppliers}</h3>
            <p>Fournisseurs</p>
          </div>
          <Link to="/suppliers" className="stat-link">Voir →</Link>
        </div>

        <div className="stat-card info">
          <div className="stat-icon">🛒</div>
          <div className="stat-content">
            <h3>{stats.totalOrders}</h3>
            <p>Commandes Client</p>
          </div>
          <Link to="/orders" className="stat-link">Voir →</Link>
        </div>

        <div className="stat-card warning">
          <div className="stat-icon">📥</div>
          <div className="stat-content">
            <h3>{stats.totalSupplyOrders}</h3>
            <p>Approvisionnements</p>
          </div>
          <Link to="/supply-orders" className="stat-link">Voir →</Link>
        </div>
      </div>

      <div className="alerts-section">
        <h3>Alertes</h3>
        <div className="alerts-grid">
          <div className={`alert-card ${stats.outOfStockItems > 0 ? 'alert-danger' : 'alert-success'}`}>
            <div className="alert-icon">⚠️</div>
            <div className="alert-content">
              <h4>{stats.outOfStockItems}</h4>
              <p>Produits en rupture de stock</p>
              {stats.outOfStockItems > 0 && (
                <Link to="/inventory?filter=out" className="alert-action">
                  Voir les produits
                </Link>
              )}
            </div>
          </div>

          <div className={`alert-card ${stats.lowStockItems > 0 ? 'alert-warning' : 'alert-success'}`}>
            <div className="alert-icon">📊</div>
            <div className="alert-content">
              <h4>{stats.lowStockItems}</h4>
              <p>Produits en stock bas</p>
              {stats.lowStockItems > 0 && (
                <Link to="/inventory?filter=low" className="alert-action">
                  Voir les produits
                </Link>
              )}
            </div>
          </div>

          <div className={`alert-card ${stats.pendingOrders > 0 ? 'alert-info' : 'alert-success'}`}>
            <div className="alert-icon">⏳</div>
            <div className="alert-content">
              <h4>{stats.pendingOrders}</h4>
              <p>Commandes en attente</p>
              {stats.pendingOrders > 0 && (
                <Link to="/orders?status=PENDING" className="alert-action">
                  Traiter les commandes
                </Link>
              )}
            </div>
          </div>

          <div className={`alert-card ${stats.pendingSupplyOrders > 0 ? 'alert-info' : 'alert-success'}`}>
            <div className="alert-icon">📦</div>
            <div className="alert-content">
              <h4>{stats.pendingSupplyOrders}</h4>
              <p>Approvisionnements en attente</p>
              {stats.pendingSupplyOrders > 0 && (
                <Link to="/supply-orders?status=PENDING" className="alert-action">
                  Gérer les approvisionnements
                </Link>
              )}
            </div>
          </div>
        </div>
      </div>

      <div className="quick-actions">
        <h3>Actions Rapides</h3>
        <div className="actions-grid">
          <Link to="/products/new" className="action-btn">
            <MdAdd /> Nouveau Produit
          </Link>
          <Link to="/suppliers/new" className="action-btn">
            <MdAdd /> Nouveau Fournisseur
          </Link>
          <Link to="/orders/new" className="action-btn">
            <MdAdd /> Nouvelle Commande
          </Link>
          <Link to="/supply-orders/new" className="action-btn">
            <MdAdd /> Nouvel Approvisionnement
          </Link>
          <Link to="/inventory/new" className="action-btn">
            <MdAdd /> Ajouter au Stock
          </Link>
          <Link to="/inventory" className="action-btn">
            📊 Voir le Stock
          </Link>
        </div>
      </div>
    </div>
  );
}
