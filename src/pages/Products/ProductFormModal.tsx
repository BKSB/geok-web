import { useState, useEffect } from 'react';
import type { Product, Supplier } from '../../types';
import Modal from '../../components/Modal';
import {
  Box,
  TextField,
  Button,
  MenuItem,
  Select,
  FormControl,
  InputLabel,
  Grid,
  Autocomplete,
} from '@mui/material';
import {
  Add as AddIcon,
  Check as CheckIcon,
} from '@mui/icons-material';

interface ProductFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (product: Product) => Promise<void>;
  product: Product | null;
  suppliers: Supplier[];
  categories: string[];
}

export default function ProductFormModal({
  isOpen,
  onClose,
  onSubmit,
  product,
  suppliers,
  categories,
}: ProductFormModalProps) {
  const [formData, setFormData] = useState<Product>({
    name: '',
    description: '',
    sku: '',
    price: 0,
    supplierId: undefined,
    category: '',
  });

  useEffect(() => {
    if (product) {
      setFormData(product);
    } else {
      setFormData({
        name: '',
        description: '',
        sku: '',
        price: 0,
        supplierId: undefined,
        category: '',
      });
    }
  }, [product, isOpen]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    
    let processedValue: any = value;
    
    if (name === 'price') {
      processedValue = Number(value);
    } else if (name === 'supplierId') {
      processedValue = value === '' ? undefined : value;
    }
    
    setFormData(prev => ({
      ...prev,
      [name]: processedValue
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
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={product ? 'Modifier le Produit' : 'Nouveau Produit'}
      size="large"
    >
      <Box component="form" onSubmit={handleSubmit} sx={{ pt: 2 }}>
        <Grid container spacing={3}>
          <Grid item xs={12} sm={6}>
            <TextField
              fullWidth
              label="SKU"
              name="sku"
              value={formData.sku}
              onChange={handleChange}
              required
            />
          </Grid>

          <Grid item xs={12} sm={6}>
            <TextField
              fullWidth
              label="Nom"
              name="name"
              value={formData.name}
              onChange={handleChange}
              required
            />
          </Grid>

          <Grid item xs={12}>
            <TextField
              fullWidth
              multiline
              rows={2}
              label="Description"
              name="description"
              value={formData.description}
              onChange={handleChange}
            />
          </Grid>

          <Grid item xs={12} sm={6}>
            <Autocomplete
              freeSolo
              options={categories}
              value={formData.category}
              onChange={(_event, newValue) => {
                setFormData(prev => ({ ...prev, category: newValue || '' }));
              }}
              onInputChange={(_event, newInputValue) => {
                setFormData(prev => ({ ...prev, category: newInputValue }));
              }}
              renderInput={(params) => (
                <TextField
                  {...params}
                  label="Catégorie"
                  required
                  helperText="Sélectionnez ou saisissez une nouvelle catégorie"
                />
              )}
            />
          </Grid>

          <Grid item  xs={12} sm={6}>
            <TextField
              fullWidth
              type="number"
              label="Prix (XOF)"
              name="price"
              value={formData.price}
              onChange={handleChange}
              inputProps={{ step: '0.01', min: '0' }}
              required
            />
          </Grid>

          <Grid item xs={12}>
            <FormControl fullWidth>
              <InputLabel>Fournisseur</InputLabel>
              <Select
                value={formData.supplierId || ''}
                label="Fournisseur"
                onChange={(e) => handleSelectChange('supplierId', e.target.value)}
              >
                <MenuItem value="">Aucun fournisseur</MenuItem>
                {suppliers.map(supplier => (
                  <MenuItem key={supplier.id} value={supplier.id}>
                    {supplier.name}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
          </Grid>
        </Grid>

        <Box sx={{ mt: 3, display: 'flex', gap: 2, justifyContent: 'flex-end' }}>
          <Button variant="outlined" onClick={onClose}>
            Annuler
          </Button>
          <Button type="submit" variant="contained" startIcon={product ? <CheckIcon /> : <AddIcon />}>
            {product ? 'Modifier' : 'Valider'}
          </Button>
        </Box>
      </Box>
    </Modal>
  );
}
