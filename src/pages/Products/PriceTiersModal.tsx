import { useState, useEffect } from 'react';
import type { Product, PriceTier, Unit, ProductPrice } from '../../types';
import { unitApi, productPriceApi } from '../../services/api';
import Modal from '../../components/Modal';
import {
  Box,
  TextField,
  Button,
  IconButton,
  Typography,
  Paper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Autocomplete,
} from '@mui/material';
import {
  Add as AddIcon,
  Delete as DeleteIcon,
  Save as SaveIcon,
} from '@mui/icons-material';

interface PriceTiersModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (priceTiers: PriceTier[]) => Promise<void>;
  product: Product | null;
}

export default function PriceTiersModal({
  isOpen,
  onClose,
  onSave,
  product,
}: PriceTiersModalProps) {
  const [priceTiers, setPriceTiers] = useState<PriceTier[]>([]);
  const [units, setUnits] = useState<Unit[]>([]);
  const [newTier, setNewTier] = useState<PriceTier>({
    id: 'new',
    unit: '',
    unitPrice: 0,
  });

  useEffect(() => {
    loadUnits();
  }, []);

  useEffect(() => {
    if (isOpen && product && product.id) {
      loadProductPrices();
    } else {
      setPriceTiers([]);
    }
  }, [product, isOpen]);

  const loadUnits = async () => {
    try {
      const response = await unitApi.getActive();
      setUnits(response.data);
    } catch (err) {
      console.error('Erreur lors du chargement des unités', err);
      // Fallback sur des unités par défaut
      setUnits([
        { name: 'Kg', description: 'Kilogramme', isActive: true },
        { name: 'g', description: 'Gramme', isActive: true },
        { name: 'L', description: 'Litre', isActive: true },
        { name: 'mL', description: 'Millilitre', isActive: true },
        { name: 'Unité', description: 'Unité', isActive: true },
        { name: 'Carton', description: 'Carton', isActive: true },
        { name: 'Boîte', description: 'Boîte', isActive: true },
        { name: 'Pièce', description: 'Pièce', isActive: true },
      ]);
    }
  };

  const loadProductPrices = async () => {
    if (!product || !product.id) return;

    try {
      const response = await productPriceApi.getByProductId(String(product.id));
      const productPrices = response.data;

      // Convertir ProductPrice en PriceTier pour l'affichage
      const tiers: PriceTier[] = productPrices.map(pp => {
        return {
          id: pp.id,
          unit: pp.unit?.name || '', // Extraire le nom de l'objet unit
          unitPrice: pp.unitPrice,
        };
      });

      setPriceTiers(tiers);
    } catch (err) {
      console.error('Erreur lors du chargement des paliers de prix', err);
      setPriceTiers([]);
    }
  };

  const addPriceTier = async () => {
    if (!product || !product.id) {
      alert('Produit invalide');
      return;
    }

    if (!newTier.unit || newTier.unit.trim() === '') {
      alert('Veuillez sélectionner une unité');
      return;
    }

    try {
      // Trouver l'ID de l'unité
      const unit = units.find(u => u.name === newTier.unit);
      
      if (!unit || !unit.id) {
        alert(`L'unité "${newTier.unit}" n'a pas été trouvée. Veuillez réessayer.`);
        return;
      }

      const productPrice: ProductPrice = {
        productId: String(product.id),
        unitId: unit.id,
        unitPrice: newTier.unitPrice,
        isActive: true,
      };

      const response = await productPriceApi.create(productPrice);
      
      // Ajouter le palier à la liste avec l'ID retourné par l'API
      const createdTier: PriceTier = {
        id: response.data.id || Date.now().toString(),
        unit: newTier.unit,
        unitPrice: newTier.unitPrice,
      };
      
      setPriceTiers([...priceTiers, createdTier]);
      
      // Réinitialiser le formulaire
      setNewTier({
        id: 'new',
        unit: '',
        unitPrice: 0,
      });
    } catch (err) {
      console.error('Erreur lors de l\'ajout du palier', err);
      alert('Erreur lors de l\'ajout du palier de prix');
    }
  };

  const removePriceTier = async (id: string) => {
    if (!window.confirm('Êtes-vous sûr de vouloir supprimer ce palier ?')) return;
    
    try {
      await productPriceApi.delete(id);
      setPriceTiers(priceTiers.filter(tier => tier.id !== id));
    } catch (err) {
      console.error('Erreur lors de la suppression du palier', err);
      alert('Erreur lors de la suppression du palier');
    }
  };

  const updateNewTier = (field: keyof PriceTier, value: string | number) => {
    setNewTier(prev => ({ ...prev, [field]: value }));
  };

  const handleUnitChange = async (newUnit: string) => {
    // Vérifier si l'unité existe déjà
    const existingUnit = units.find(u => u.name.toLowerCase() === newUnit.toLowerCase());
    
    if (!existingUnit && newUnit.trim()) {
      // Créer la nouvelle unité
      try {
        await unitApi.create({
          name: newUnit.trim(),
          description: `Unité: ${newUnit.trim()}`,
          isActive: true,
          conversionFactor: 1,
        });
        // Recharger la liste des unités
        await loadUnits();
      } catch (err) {
        console.error('Erreur lors de la création de l\'unité', err);
      }
    }
    
    // Mettre à jour le nouveau palier avec l'unité
    updateNewTier('unit', newUnit);
  };

  const handleSave = async () => {
    // Appeler onSave pour mettre à jour l'état local
    await onSave(priceTiers);
    onClose();
  };

  const unitOptions = units.map(u => u.name);

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={`Gestion des Paliers de Prix - ${product?.name || ''}`}
      size="large"
    >
      <Box sx={{ pt: 2 }}>
        <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
          Ajoutez des paliers de prix pour chaque unité de mesure
        </Typography>

        <TableContainer component={Paper} variant="outlined">
          <Table>
            <TableHead>
              <TableRow>
                <TableCell width="40%">Unité</TableCell>
                <TableCell width="40%">Prix Unitaire (XOF)</TableCell>
                <TableCell width="20%" align="center">Action</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {/* Ligne d'édition pour nouveau palier */}
              <TableRow sx={{ bgcolor: 'action.hover' }}>
                <TableCell>
                  <Autocomplete
                    freeSolo
                    options={unitOptions}
                    value={newTier.unit}
                    onChange={(_event, newValue) => {
                      if (newValue) {
                        handleUnitChange(newValue);
                      }
                    }}
                    onInputChange={(_event, newInputValue, reason) => {
                      if (reason === 'input') {
                        updateNewTier('unit', newInputValue);
                      }
                    }}
                    onBlur={(e) => {
                      const input = (e.target as HTMLInputElement).value;
                      if (input && input.trim()) {
                        handleUnitChange(input.trim());
                      }
                    }}
                    renderInput={(params) => (
                      <TextField
                        {...params}
                        size="small"
                        placeholder="Sélectionnez ou saisissez"
                        required
                      />
                    )}
                  />
                </TableCell>
                <TableCell>
                  <TextField
                    type="number"
                    size="small"
                    value={newTier.unitPrice}
                    onChange={(e) => updateNewTier('unitPrice', Number(e.target.value))}
                    inputProps={{ step: '0.01', min: 0 }}
                    fullWidth
                  />
                </TableCell>
                <TableCell align="center">
                  <Button
                    size="small"
                    variant="contained"
                    color="success"
                    startIcon={<AddIcon />}
                    onClick={addPriceTier}
                  >
                    Ajouter
                  </Button>
                </TableCell>
              </TableRow>

              {/* Lignes d'affichage des paliers existants */}
              {priceTiers.map((tier) => (
                <TableRow key={tier.id}>
                  <TableCell><strong>{tier.unit}</strong></TableCell>
                  <TableCell>{tier.unitPrice.toFixed(2)} XOF</TableCell>
                  <TableCell align="center">
                    <IconButton
                      size="small"
                      color="error"
                      onClick={() => removePriceTier(tier.id!)}
                    >
                      <DeleteIcon fontSize="small" />
                    </IconButton>
                  </TableCell>
                </TableRow>
              ))}

              {priceTiers.length === 0 && (
                <TableRow>
                  <TableCell colSpan={3} align="center" sx={{ py: 2, color: 'text.secondary' }}>
                    Aucun palier de prix défini
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </TableContainer>
      </Box>
    </Modal>
  );
}
