import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { inventoryApi, productApi } from '../../services/api';
import type { Inventory, Product } from '../../types';
import { MdEdit, MdTune, MdAdd } from 'react-icons/md';
import '../Products/ProductList.css';
import './Inventory.css';

export default function InventoryList() {
  const [inventory, setInventory] = useState<Inventory[]>([]);
  const [products, setProducts] = useState<Map<number, Product>>(new Map());
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [filter, setFilter] = useState<'all' | 'low' | 'out'>('all');

  useEffect(() => {
    loadData();
  }, [filter]);

  const loadData = async () => {
    try {
      setLoading(true);
      let invResponse;
      if (filter === 'low') {
        invResponse = await inventoryApi.getLowStock();
      } else if (filter === 'out') {
        invResponse = await inventoryApi.getOutOfStock();
      } else {
        invResponse = await inventoryApi.getAll();
      }
      setInventory(invResponse.data);

      const prodResponse = await productApi.getAll();
      const prodMap = new Map();
      prodResponse.data.forEach(p => prodMap.set(p.id!, p));
      setProducts(prodMap);
      
      setError(null);
    } catch (err) {
      setError('Erreur lors du chargement du stock');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const getStockStatus = (item: Inventory) => {
    if (item.quantityInStock === 0) return 'out-of-stock';
    if (item.quantityInStock <= item.reorderPoint) return 'low-stock';
    return 'in-stock';
  };

  const getStockLabel = (item: Inventory) => {
    if (item.quantityInStock === 0) return 'Rupture';
    if (item.quantityInStock <= item.reorderPoint) return 'Stock bas';
    return 'En stock';
  };

  if (loading) return <div className="loading">Chargement...</div>;
  if (error) return <div className="error">{error}</div>;

  return (
    <div className="product-list">
      <div className="page-header">
        <h2>Gestion du Stock</h2>
        <Link to="/inventory/new" className="btn btn-primary">
          <MdAdd /> Ajouter au Stock
        </Link>
      </div>

      <div className="filters">
        <div className="filter-box">
          <button
            onClick={() => setFilter('all')}
            className={`btn ${filter === 'all' ? 'btn-primary' : 'btn-secondary'}`}
          >
            Tous
          </button>
          <button
            onClick={() => setFilter('low')}
            className={`btn ${filter === 'low' ? 'btn-primary' : 'btn-secondary'}`}
          >
            Stock bas
          </button>
          <button
            onClick={() => setFilter('out')}
            className={`btn ${filter === 'out' ? 'btn-primary' : 'btn-secondary'}`}
          >
            Rupture
          </button>
        </div>
      </div>

      <div className="table-container">
        <table>
          <thead>
            <tr>
              <th>Produit</th>
              <th>Emplacement</th>
              <th>Quantité</th>
              <th>Min</th>
              <th>Max</th>
              <th>Point de Commande</th>
              <th>Statut</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {inventory.length === 0 ? (
              <tr>
                <td colSpan={8} className="no-data">Aucun article en stock</td>
              </tr>
            ) : (
              inventory.map((item) => (
                <tr key={item.id}>
                  <td><strong>{products.get(item.productId)?.name || `Produit #${item.productId}`}</strong></td>
                  <td>{item.location}</td>
                  <td className="quantity">{item.quantityInStock}</td>
                  <td>{item.minimumStock}</td>
                  <td>{item.maximumStock}</td>
                  <td>{item.reorderPoint}</td>
                  <td>
                    <span className={`stock-status ${getStockStatus(item)}`}>
                      {getStockLabel(item)}
                    </span>
                  </td>
                  <td>
                    <div className="actions">
                      <Link to={`/inventory/${item.id}/adjust`} className="btn btn-sm btn-info">
                        <MdTune /> Ajuster
                      </Link>
                      <Link to={`/inventory/${item.id}/edit`} className="btn btn-sm btn-warning">
                        <MdEdit /> Modifier
                      </Link>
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
