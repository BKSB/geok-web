import { useEffect, useState } from 'react';
import { unitApi } from '../../services/api';
import type { Unit } from '../../types';
import UnitFormModal from './UnitFormModal';
import {
  Box,
  Paper,
  Typography,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  IconButton,
  Fab,
  Chip,
} from '@mui/material';
import {
  Edit as EditIcon,
  Delete as DeleteIcon,
  Add as AddIcon,
} from '@mui/icons-material';

export default function UnitList() {
  const [units, setUnits] = useState<Unit[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  
  // Modal states
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingUnit, setEditingUnit] = useState<Unit | null>(null);

  useEffect(() => {
    loadUnits();
  }, []);

  const loadUnits = async () => {
    try {
      setLoading(true);
      const response = await unitApi.getAll();
      setUnits(response.data);
      setError(null);
    } catch (err) {
      setError('Erreur lors du chargement des unités');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!window.confirm('Êtes-vous sûr de vouloir supprimer cette unité ?')) return;
    
    try {
      await unitApi.delete(id);
      loadUnits();
    } catch (err) {
      alert('Erreur lors de la suppression de l\'unité');
      console.error(err);
    }
  };

  const openCreateModal = () => {
    setEditingUnit(null);
    setIsModalOpen(true);
  };

  const openEditModal = (unit: Unit) => {
    setEditingUnit(unit);
    setIsModalOpen(true);
  };

  const closeModal = () => {
    setIsModalOpen(false);
    setEditingUnit(null);
  };

  const handleSubmit = async (unit: Unit) => {
    try {
      if (editingUnit && editingUnit.id) {
        await unitApi.update(editingUnit.id, unit);
      } else {
        await unitApi.create(unit);
      }
      closeModal();
      loadUnits();
    } catch (err) {
      alert('Erreur lors de l\'enregistrement de l\'unité');
      console.error(err);
    }
  };

  if (loading) return <Box sx={{ textAlign: 'center', py: 4 }}><Typography>Chargement...</Typography></Box>;
  if (error) return <Box sx={{ textAlign: 'center', py: 4, color: 'error.main' }}><Typography>{error}</Typography></Box>;

  return (
    <Box>
      <Paper sx={{ p: 3, mb: 3 }}>
        <Typography variant="h5" gutterBottom fontWeight="bold">
          Gestion des Unités de Mesure
        </Typography>
        <Typography variant="body2" color="text.secondary">
          Gérez les unités utilisées pour les paliers de prix des produits
        </Typography>
      </Paper>

      <TableContainer component={Paper}>
        <Table>
          <TableHead>
            <TableRow>
              <TableCell>Nom</TableCell>
              <TableCell>Description</TableCell>
              <TableCell align="center">Quantité</TableCell>
              <TableCell align="center">Facteur de Conversion</TableCell>
              <TableCell align="center">Statut</TableCell>
              <TableCell align="center">Actions</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {units.length === 0 ? (
              <TableRow>
                <TableCell colSpan={6} align="center">
                  Aucune unité trouvée
                </TableCell>
              </TableRow>
            ) : (
              units.map((unit) => (
                <TableRow key={unit.id} hover>
                  <TableCell><strong>{unit.name}</strong></TableCell>
                  <TableCell>{unit.description || '-'}</TableCell>
                  <TableCell align="center">{unit.quantity || 0}</TableCell>
                  <TableCell align="center">{unit.conversionFactor || 1}</TableCell>
                  <TableCell align="center">
                    <Chip 
                      label={unit.isActive ? 'Active' : 'Inactive'} 
                      color={unit.isActive ? 'success' : 'default'} 
                      size="small" 
                    />
                  </TableCell>
                  <TableCell align="center">
                    <IconButton color="warning" size="small" onClick={() => openEditModal(unit)}>
                      <EditIcon />
                    </IconButton>
                    <IconButton color="error" size="small" onClick={() => handleDelete(unit.id!)}>
                      <DeleteIcon />
                    </IconButton>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </TableContainer>

      <Fab
        color="primary"
        aria-label="add"
        sx={{ position: 'fixed', bottom: 24, right: 24 }}
        onClick={openCreateModal}
      >
        <AddIcon />
      </Fab>

      <UnitFormModal
        isOpen={isModalOpen}
        onClose={closeModal}
        onSubmit={handleSubmit}
        unit={editingUnit}
      />
    </Box>
  );
}
