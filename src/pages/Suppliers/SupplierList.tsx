import { useEffect, useState } from 'react';
import { supplierApi } from '../../services/api';
import type { Supplier, SupplierStatus } from '../../types';
import Modal from '../../components/Modal';
import { MdEdit, MdDelete } from 'react-icons/md';
import '../Products/ProductList.css';

export default function SupplierList() {
  const [suppliers, setSuppliers] = useState<Supplier[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  
  // Modal states
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingSupplier, setEditingSupplier] = useState<Supplier | null>(null);
  const [formData, setFormData] = useState<Supplier>({
    name: '',
    email: '',
    phone: '',
    address: '',
    country: '',
    contactPerson: '',
    notes: '',
    status: 'ACTIVE' as SupplierStatus,
  });

  useEffect(() => {
    loadSuppliers();
  }, []);

  const loadSuppliers = async () => {
    try {
      setLoading(true);
      const response = await supplierApi.getAll();
      setSuppliers(response.data);
      setError(null);
    } catch (err) {
      setError('Erreur lors du chargement des fournisseurs');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id: number) => {
    if (!window.confirm('Êtes-vous sûr de vouloir supprimer ce fournisseur ?')) return;
    
    try {
      await supplierApi.delete(id);
      loadSuppliers();
    } catch (err) {
      alert('Erreur lors de la suppression du fournisseur');
      console.error(err);
    }
  };

  const handleSearch = async () => {
    if (!searchTerm) {
      loadSuppliers();
      return;
    }

    try {
      setLoading(true);
      const response = await supplierApi.search(searchTerm);
      setSuppliers(response.data);
      setError(null);
    } catch (err) {
      setError('Erreur lors de la recherche');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const openCreateModal = () => {
    setEditingSupplier(null);
    setFormData({
      name: '',
      email: '',
      phone: '',
      address: '',
      country: '',
      contactPerson: '',
      notes: '',
      status: 'ACTIVE' as SupplierStatus,
    });
    setIsModalOpen(true);
  };

  const openEditModal = (supplier: Supplier) => {
    setEditingSupplier(supplier);
    setFormData(supplier);
    setIsModalOpen(true);
  };

  const closeModal = () => {
    setIsModalOpen(false);
    setEditingSupplier(null);
    setFormData({
      name: '',
      email: '',
      phone: '',
      address: '',
      country: '',
      contactPerson: '',
      notes: '',
      status: 'ACTIVE' as SupplierStatus,
    });
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    try {
      if (editingSupplier) {
        await supplierApi.update(editingSupplier.id!, formData);
      } else {
        await supplierApi.create(formData);
      }
      closeModal();
      loadSuppliers();
    } catch (err) {
      alert('Erreur lors de l\'enregistrement du fournisseur');
      console.error(err);
    }
  };

  const getStatusClass = (status: string) => {
    switch (status) {
      case 'ACTIVE': return 'status-active';
      case 'INACTIVE': return 'status-inactive';
      case 'SUSPENDED': return 'status-suspended';
      default: return '';
    }
  };

  if (loading) return <div className="loading">Chargement...</div>;
  if (error) return <div className="error">{error}</div>;

  return (
    <>
    <div className="product-list">
      <div className="page-header">
        <h2>Gestion des Fournisseurs</h2>
      </div>

      <div className="filters">
        <div className="search-box">
          <input
            type="text"
            placeholder="Rechercher un fournisseur..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            onKeyPress={(e) => e.key === 'Enter' && handleSearch()}
          />
          <button onClick={handleSearch} className="btn btn-secondary">
            Rechercher
          </button>
          <button onClick={loadSuppliers} className="btn btn-secondary">
            Réinitialiser
          </button>
        </div>
      </div>

      <div className="table-container">
        <table>
          <thead>
            <tr>
              <th>Nom</th>
              <th>Email</th>
              <th>Téléphone</th>
              <th>Pays</th>
              <th>Contact</th>
              <th>Statut</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {suppliers.length === 0 ? (
              <tr>
                <td colSpan={7} className="no-data">Aucun fournisseur trouvé</td>
              </tr>
            ) : (
              suppliers.map((supplier) => (
                <tr key={supplier.id}>
                  <td><strong>{supplier.name}</strong></td>
                  <td>{supplier.email}</td>
                  <td>{supplier.phone}</td>
                  <td>{supplier.country}</td>
                  <td>{supplier.contactPerson}</td>
                  <td>
                    <span className={`badge ${getStatusClass(supplier.status)}`}>
                      {supplier.status}
                    </span>
                  </td>
                  <td>
                    <div className="actions">
                      <button onClick={() => openEditModal(supplier)} className="btn btn-sm btn-warning">
                        <MdEdit /> Modifier
                      </button>
                      <button
                        onClick={() => handleDelete(supplier.id!)}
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
    </div>
    
    {/* Floating Action Button */}
    <button className="fab" onClick={openCreateModal} title="Nouveau Fournisseur">
      +
    </button>

    {/* Modal de création/édition */}
    <Modal isOpen={isModalOpen} onClose={closeModal} title={editingSupplier ? 'Modifier le Fournisseur' : 'Nouveau Fournisseur'}>
      <form onSubmit={handleSubmit}>
        <div className="form-grid">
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

          <div className="form-group">
            <label htmlFor="email">Email *</label>
            <input
              type="email"
              id="email"
              name="email"
              value={formData.email}
              onChange={handleChange}
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="phone">Téléphone *</label>
            <input
              type="tel"
              id="phone"
              name="phone"
              value={formData.phone}
              onChange={handleChange}
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="contactPerson">Personne de Contact *</label>
            <input
              type="text"
              id="contactPerson"
              name="contactPerson"
              value={formData.contactPerson}
              onChange={handleChange}
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="country">Pays *</label>
            <input
              type="text"
              id="country"
              name="country"
              value={formData.country}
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
              <option value="ACTIVE">Actif</option>
              <option value="INACTIVE">Inactif</option>
              <option value="SUSPENDED">Suspendu</option>
            </select>
          </div>

          <div className="form-group full-width">
            <label htmlFor="address">Adresse *</label>
            <textarea
              id="address"
              name="address"
              value={formData.address}
              onChange={handleChange}
              rows={2}
              required
            />
          </div>

          <div className="form-group full-width">
            <label htmlFor="notes">Notes</label>
            <textarea
              id="notes"
              name="notes"
              value={formData.notes || ''}
              onChange={handleChange}
              rows={3}
            />
          </div>
        </div>

        <div className="form-actions">
          <button type="submit" className="btn btn-primary">
            {editingSupplier ? 'Modifier' : 'Créer'}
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
