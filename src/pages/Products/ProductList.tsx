import { useEffect, useState } from 'react';
import { productApi, supplierApi } from '../../services/api';
import type { Product, Supplier, PriceTier } from '../../types';
import ProductFormModal from './ProductFormModal';
import PriceTiersModal from './PriceTiersModal';
import {
  Box,
  Paper,
  Typography,
  TextField,
  Button,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  IconButton,
  Fab,
  Chip,
  Grid,
  Stack,
  TablePagination,
  InputAdornment,
  Autocomplete,
  Tooltip
} from '@mui/material';

import {
  Edit as EditIcon,
  Delete as DeleteIcon,
  Add as AddIcon,
  Search as SearchIcon,
  Clear as ClearIcon,
  AttachMoney as PriceIcon,
} from '@mui/icons-material';

export default function ProductList() {
  const [products, setProducts] = useState<Product[]>([]);
  const [allProducts, setAllProducts] = useState<Product[]>([]);
  const [suppliers, setSuppliers] = useState<Supplier[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('');
  
  // Pagination states
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [totalElements, setTotalElements] = useState(0);
  
  // Modal states
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  
  // Price Tiers Modal states
  const [isPriceTiersModalOpen, setIsPriceTiersModalOpen] = useState(false);
  const [selectedProductForPriceTiers, setSelectedProductForPriceTiers] = useState<Product | null>(null);

  useEffect(() => {
    loadProducts();
    loadSuppliers();
  }, []);

  const loadProducts = async (pageNum = page, pageSize = rowsPerPage) => {
    try {
      setLoading(true);
      const response = await productApi.getAll(pageNum, pageSize);
      // La réponse est paginée avec la structure: { content, totalElements, totalPages, ... }
      const loadedProducts = response.data.content || response.data;
      setProducts(loadedProducts);
      setAllProducts(loadedProducts);
      setTotalElements(response.data.totalElements || response.data.length || 0);
      setError(null);
    } catch (err) {
      setError('Erreur lors du chargement des produits');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const loadSuppliers = async () => {
    try {
      const response = await supplierApi.getActive();
      setSuppliers(response.data);
    } catch (err) {
      console.error('Erreur lors du chargement des fournisseurs', err);
    }
  };

  const handleDelete = async (id: number) => {
    if (!window.confirm('Êtes-vous sûr de vouloir supprimer ce produit ?')) return;
    
    try {
      await productApi.delete(id);
      loadProducts();
    } catch (err) {
      alert('Erreur lors de la suppression du produit');
      console.error(err);
    }
  };

  const handleSearch = async () => {
    if (!searchTerm) {
      setPage(0);
      loadProducts(0, rowsPerPage);
      setCategoryFilter('');
      return;
    }

    try {
      setLoading(true);
      const response = await productApi.search(searchTerm, 0, rowsPerPage);
      const searchResults = response.data.content || response.data;
      setProducts(searchResults);
      setAllProducts(searchResults);
      setTotalElements(response.data.totalElements || response.data.length || 0);
      setPage(0);
      setCategoryFilter('');
      setError(null);
    } catch (err) {
      setError('Erreur lors de la recherche');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleChangePage = (_event: unknown, newPage: number) => {
    setPage(newPage);
    loadProducts(newPage, rowsPerPage);
  };

  const handleChangeRowsPerPage = (event: React.ChangeEvent<HTMLInputElement>) => {
    const newRowsPerPage = parseInt(event.target.value, 10);
    setRowsPerPage(newRowsPerPage);
    setPage(0);
    loadProducts(0, newRowsPerPage);
  };

  const openCreateModal = () => {
    setEditingProduct(null);
    setIsModalOpen(true);
  };

  const openEditModal = (product: Product) => {
    setEditingProduct(product);
    setIsModalOpen(true);
  };

  const closeModal = () => {
    setIsModalOpen(false);
    setEditingProduct(null);
  };

  const handleSubmit = async (product: Product) => {
    try {
      const payload = { ...product };
      if (payload.supplierId === undefined || payload.supplierId === 0) {
        delete payload.supplierId;
      }
      
      if (editingProduct) {
        await productApi.update(editingProduct.id!, payload);
      } else {
        await productApi.create(payload);
      }
      closeModal();
      loadProducts();
    } catch (err) {
      alert('Erreur lors de l\'enregistrement du produit');
      console.error(err);
    }
  };

  const openPriceTiersModal = (product: Product) => {
    setSelectedProductForPriceTiers(product);
    setIsPriceTiersModalOpen(true);
  };

  const closePriceTiersModal = () => {
    setIsPriceTiersModalOpen(false);
    setSelectedProductForPriceTiers(null);
  };

  const handleSavePriceTiers = async (priceTiers: PriceTier[]) => {
    if (!selectedProductForPriceTiers) return;
    
    try {
      const updatedProduct = { ...selectedProductForPriceTiers, priceTiers };
      await productApi.update(selectedProductForPriceTiers.id!, updatedProduct);
      loadProducts();
    } catch (err) {
      alert('Erreur lors de l\'enregistrement des paliers de prix');
      console.error(err);
    }
  };

  const categories = [...new Set(allProducts.map(p => p.category))];

  if (loading && products.length === 0) return <Box sx={{ textAlign: 'center', py: 4 }}><Typography>Chargement...</Typography></Box>;
  if (error && products.length === 0) return <Box sx={{ textAlign: 'center', py: 4, color: 'error.main' }}><Typography>{error}</Typography></Box>;

  return (
    <Box>
      <Paper sx={{ p: 3, mb: 3 }}>
        <Typography variant="h5" gutterBottom fontWeight="bold">
          Gestion des Produits
        </Typography>

        <Grid container spacing={2} sx={{ mt: 2 }}>
          <Grid item xs={12} md={6}>
            <TextField
              fullWidth
              size="small"
              placeholder="Rechercher un produit..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              onKeyPress={(e) => e.key === 'Enter' && handleSearch()}
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <SearchIcon />
                  </InputAdornment>
                ),
                endAdornment: searchTerm && (
                  <InputAdornment position="end">
                    <IconButton
                      size="small"
                      onClick={() => {
                        setSearchTerm('');
                        setPage(0);
                        loadProducts(0, rowsPerPage);
                      }}
                    >
                      <ClearIcon fontSize="small" />
                    </IconButton>
                  </InputAdornment>
                ),
              }}
            />
          </Grid>
          <Grid item xs={12} md={6}>
            <Stack direction="row" spacing={1}>
              <Autocomplete
                fullWidth
                size="small"
                options={categories}
                value={categoryFilter || null}
                onChange={(_event, newValue) => {
                  const selectedCategory = newValue || '';
                  setCategoryFilter(selectedCategory);
                  if (selectedCategory) {
                    const filtered = allProducts.filter(p => p.category === selectedCategory);
                    setProducts(filtered);
                    setTotalElements(filtered.length);
                    setPage(0);
                  } else {
                    setProducts(allProducts);
                    setTotalElements(allProducts.length);
                    setPage(0);
                  }
                }}
                renderInput={(params) => (
                  <TextField
                    {...params}
                    label="Catégorie"
                    placeholder="Filtrer par catégorie"
                  />
                )}
              />
              <Button variant="outlined" onClick={() => { setCategoryFilter(''); setSearchTerm(''); setPage(0); loadProducts(0, rowsPerPage); }}>
                Réinitialiser
              </Button>
            </Stack>
          </Grid>
        </Grid>
      </Paper>

      <TableContainer component={Paper}>
        <Table>
          <TableHead>
            <TableRow>
              <TableCell>SKU</TableCell>
              <TableCell>Nom</TableCell>
              <TableCell>Description</TableCell>
              <TableCell>Catégorie</TableCell>
              <TableCell align="right">Prix</TableCell>
              <TableCell align="center">Unité</TableCell>
              <TableCell align="center">Paliers de Prix</TableCell>
              <TableCell align="center"></TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {products.length === 0 ? (
              <TableRow>
                <TableCell colSpan={8} align="center">
                  Aucun produit trouvé
                </TableCell>
              </TableRow>
            ) : (
              products.map((product) => (
                <TableRow key={product.id} hover>
                  <TableCell>{product.sku}</TableCell>
                  <TableCell><strong>{product.name}</strong></TableCell>
                  <TableCell>{product.description}</TableCell>
                  <TableCell>
                    <Chip label={product.category} color="primary" size="small" />
                  </TableCell>
                  <TableCell align="right" sx={{ color: 'success.main', fontWeight: 'bold' }}>
                    {product.price.toFixed(2)} XOF
                  </TableCell>
                  <TableCell align="center">
                    {product.unit ? (
                      <Chip label={product.unit} variant="outlined" size="small" />
                    ) : (
                      <span style={{ color: '#999' }}>-</span>
                    )}
                  </TableCell>
                  <TableCell align="center">
                    {product.priceTiers && product.priceTiers.length > 0 ? (
                      <Tooltip
                        title={
                          <Box>
                            {product.priceTiers.map((tier, index) => (
                              <Box key={index} sx={{ mb: 0.5 }}>
                                {tier.unit}: {tier.minQuantity} - {tier.maxQuantity} → {tier.unitPrice.toFixed(2)} XOF
                              </Box>
                            ))}
                          </Box>
                        }
                      >
                        <Chip
                          label={`${product.priceTiers.length} palier${product.priceTiers.length > 1 ? 's' : ''}`}
                          color="info"
                          size="small"
                          sx={{ cursor: 'pointer' }}
                        />
                      </Tooltip>
                    ) : (
                      <span style={{ color: '#999' }}>-</span>
                    )}
                  </TableCell>
                  <TableCell align="center">
                    <IconButton color="info" size="small" onClick={() => openPriceTiersModal(product)} title="Gérer les paliers de prix">
                      <PriceIcon />
                    </IconButton>
                    <IconButton color="warning" size="small" onClick={() => openEditModal(product)}>
                      <EditIcon />
                    </IconButton>
                    <IconButton color="error" size="small" onClick={() => handleDelete(product.id!)}>
                      <DeleteIcon />
                    </IconButton>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </TableContainer>

      <TablePagination
        component="div"
        count={totalElements}
        page={page}
        onPageChange={handleChangePage}
        rowsPerPage={rowsPerPage}
        onRowsPerPageChange={handleChangeRowsPerPage}
        rowsPerPageOptions={[5, 10, 25, 50]}
        labelRowsPerPage="Lignes par page:"
        labelDisplayedRows={({ from, to, count }) => `${from}-${to} sur ${count}`}
      />

      <Fab
        color="primary"
        aria-label="add"
        sx={{ position: 'fixed', bottom: 24, right: 24 }}
        onClick={openCreateModal}
      >
        <AddIcon />
      </Fab>

      <ProductFormModal
        isOpen={isModalOpen}
        onClose={closeModal}
        onSubmit={handleSubmit}
        product={editingProduct}
        suppliers={suppliers}
        categories={categories}
      />

      <PriceTiersModal
        isOpen={isPriceTiersModalOpen}
        onClose={closePriceTiersModal}
        onSave={handleSavePriceTiers}
        product={selectedProductForPriceTiers}
      />
    </Box>
  );
}
