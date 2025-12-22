import { useState, useEffect } from 'react';
import type { Unit } from '../../types';
import {
  Box,
  TextField,
  Button,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  FormControlLabel,
  Switch,
} from '@mui/material';
import {
  Add as AddIcon,
  Check as CheckIcon,
  Close as CloseIcon,
} from '@mui/icons-material';

interface UnitFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (unit: Unit) => Promise<void>;
  unit: Unit | null;
}

export default function UnitFormModal({
  isOpen,
  onClose,
  onSubmit,
  unit,
}: UnitFormModalProps) {
  const [formData, setFormData] = useState<Unit>({
    name: '',
    description: '',
    quantity: 0,
    isActive: true,
    conversionFactor: 1,
  });

  useEffect(() => {
    if (unit) {
      setFormData(unit);
    } else {
      setFormData({
        name: '',
        description: '',
        quantity: 0,
        isActive: true,
        conversionFactor: 1,
      });
    }
  }, [unit, isOpen]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value, type, checked } = e.target;
    
    let processedValue: any = value;
    
    if (type === 'checkbox') {
      processedValue = checked;
    } else if (name === 'conversionFactor' || name === 'quantity') {
      processedValue = Number(value);
    }
    
    setFormData(prev => ({
      ...prev,
      [name]: processedValue
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await onSubmit(formData);
  };

  return (
    <Dialog open={isOpen} onClose={onClose} maxWidth="sm" fullWidth>
      <DialogTitle>
        {unit ? 'Modifier l\'Unité' : 'Nouvelle Unité'}
      </DialogTitle>
      <DialogContent>
        <Box component="form" id="unit-form" onSubmit={handleSubmit} sx={{ pt: 2 }}>
          <TextField
            fullWidth
            label="Nom"
            name="name"
            value={formData.name}
            onChange={handleChange}
            required
            sx={{ mb: 2 }}
            inputProps={{ maxLength: 100 }}
          />
          
          <TextField
            fullWidth
            label="Description"
            name="description"
            value={formData.description}
            onChange={handleChange}
            multiline
            rows={2}
            sx={{ mb: 2 }}
            inputProps={{ maxLength: 500 }}
          />
          
          <TextField
            fullWidth
            type="number"
            label="Quantité"
            name="quantity"
            value={formData.quantity}
            onChange={handleChange}
            inputProps={{ min: 0 }}
            sx={{ mb: 2 }}
            helperText="Quantité de cette unité (ex: 6 pour un carton de 6)"
          />
          
          <TextField
            fullWidth
            type="number"
            label="Facteur de Conversion"
            name="conversionFactor"
            value={formData.conversionFactor}
            onChange={handleChange}
            inputProps={{ min: 1 }}
            sx={{ mb: 2 }}
            helperText="Facteur de conversion par rapport à l'unité de base"
          />
          
          <FormControlLabel
            control={
              <Switch
                checked={formData.isActive}
                onChange={handleChange}
                name="isActive"
              />
            }
            label="Unité active"
          />
        </Box>
      </DialogContent>
      <DialogActions>
        <Button onClick={onClose} startIcon={<CloseIcon />}>
          Annuler
        </Button>
        <Button 
          type="submit" 
          form="unit-form" 
          variant="contained" 
          startIcon={unit ? <CheckIcon /> : <AddIcon />}
        >
          {unit ? 'Modifier' : 'Créer'}
        </Button>
      </DialogActions>
    </Dialog>
  );
}
