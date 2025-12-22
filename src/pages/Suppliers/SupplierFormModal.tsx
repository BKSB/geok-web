import { useState, useEffect } from 'react';
import type { Supplier, SupplierStatus } from '../../types';
import {
  Box,
  TextField,
  Button,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Grid,
  MenuItem,
  Select,
  FormControl,
  InputLabel,
} from '@mui/material';
import {
  Add as AddIcon,
  Check as CheckIcon,
  Close as CloseIcon,
} from '@mui/icons-material';

interface SupplierFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (supplier: Supplier) => Promise<void>;
  supplier: Supplier | null;
}

export default function SupplierFormModal({
  isOpen,
  onClose,
  onSubmit,
  supplier,
}: SupplierFormModalProps) {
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
    if (supplier) {
      setFormData(supplier);
    } else {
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
    }
  }, [supplier, isOpen]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleSelectChange = (name: string, value: any) => {
    setFormData(prev => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await onSubmit(formData);
  };

  return (
    <Dialog open={isOpen} onClose={onClose} maxWidth="md" fullWidth>
      <DialogTitle>
        {supplier ? 'Modifier le Fournisseur' : 'Nouveau Fournisseur'}
      </DialogTitle>
      <DialogContent>
        <Box component="form" id="supplier-form" onSubmit={handleSubmit} sx={{ pt: 2 }}>
          <Grid container spacing={3}>
            <Grid item xs={12}>
              <TextField
                fullWidth
                label="Nom"
                name="name"
                value={formData.name}
                onChange={handleChange}
                required
                inputProps={{ minLength: 2, maxLength: 255 }}
              />
            </Grid>

            <Grid item xs={12} sm={4}>
              <TextField
                fullWidth
                type="email"
                label="Email"
                name="email"
                value={formData.email}
                onChange={handleChange}
                required
              />
            </Grid>

            <Grid item xs={12} sm={4}>
              <TextField
                fullWidth
                label="Téléphone"
                name="phone"
                value={formData.phone}
                onChange={handleChange}
                required
              />
            </Grid>

            <Grid item xs={12} sm={4}>
              <TextField
                fullWidth
                label="Pays"
                name="country"
                value={formData.country}
                onChange={handleChange}
                required
                inputProps={{ minLength: 2, maxLength: 100 }}
              />
            </Grid>

            <Grid item xs={12}>
              <TextField
                fullWidth
                label="Adresse"
                name="address"
                value={formData.address}
                onChange={handleChange}
                required
                inputProps={{ maxLength: 1000 }}
              />
            </Grid>

            <Grid item xs={12} sm={8}>
              <TextField
                fullWidth
                label="Personne de Contact"
                name="contactPerson"
                value={formData.contactPerson || ''}
                onChange={handleChange}
                inputProps={{ maxLength: 255 }}
              />
            </Grid>

            <Grid item xs={12} sm={4}>
              <FormControl fullWidth required>
                <InputLabel>Statut</InputLabel>
                <Select
                  value={formData.status}
                  label="Statut"
                  onChange={(e) => handleSelectChange('status', e.target.value)}
                >
                  <MenuItem value="ACTIVE">Actif</MenuItem>
                  <MenuItem value="INACTIVE">Inactif</MenuItem>
                  <MenuItem value="SUSPENDED">Suspendu</MenuItem>
                </Select>
              </FormControl>
            </Grid>

            <Grid item xs={12}>
              <TextField
                fullWidth
                multiline
                rows={3}
                label="Notes"
                name="notes"
                value={formData.notes || ''}
                onChange={handleChange}
                inputProps={{ maxLength: 500 }}
              />
            </Grid>
          </Grid>
        </Box>
      </DialogContent>
      <DialogActions>
        <Button onClick={onClose} startIcon={<CloseIcon />}>
          Annuler
        </Button>
        <Button 
          type="submit" 
          form="supplier-form" 
          variant="contained" 
          startIcon={supplier ? <CheckIcon /> : <AddIcon />}
        >
          {supplier ? 'Modifier' : 'Créer'}
        </Button>
      </DialogActions>
    </Dialog>
  );
}
