import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { productApi, orderApi, supplyOrderApi, inventoryApi, supplierApi } from '../../services/api';
import {
  Box,
  Card,
  CardContent,
  Typography,
  Button,
  Alert,
  AlertTitle,
  Paper,
  Grid,
} from '@mui/material';
import {
  Inventory as InventoryIcon,
  Business as BusinessIcon,
  ShoppingCart as ShoppingCartIcon,
  LocalShipping as LocalShippingIcon,
  Warning as WarningIcon,
  TrendingDown as TrendingDownIcon,
  HourglassEmpty as HourglassEmptyIcon,
  Add as AddIcon,
  Assessment as AssessmentIcon,
} from '@mui/icons-material';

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

  if (loading) return <Box sx={{ textAlign: 'center', py: 4 }}><Typography>Chargement...</Typography></Box>;

  return (
    <Box>
      <Typography variant="h4" gutterBottom fontWeight="bold" sx={{ mb: 4 }}>
        Tableau de Bord
      </Typography>
      
      <Grid container spacing={3} sx={{ mb: 4 }}>
        <Grid item xs={12} sm={6} md={3}>
          <Card sx={{ bgcolor: 'primary.main', color: 'white', height: '100%' }}>
            <CardContent>
              <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                <InventoryIcon sx={{ fontSize: 40, mr: 2 }} />
                <Box>
                  <Typography variant="h3" fontWeight="bold">{stats.totalProducts}</Typography>
                  <Typography variant="body2">Produits</Typography>
                </Box>
              </Box>
              <Button
                component={Link}
                to="/products"
                variant="text"
                sx={{ color: 'white', textDecoration: 'underline' }}
              >
                Voir →
              </Button>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} sm={6} md={3}>
          <Card sx={{ bgcolor: 'success.main', color: 'white', height: '100%' }}>
            <CardContent>
              <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                <BusinessIcon sx={{ fontSize: 40, mr: 2 }} />
                <Box>
                  <Typography variant="h3" fontWeight="bold">{stats.totalSuppliers}</Typography>
                  <Typography variant="body2">Fournisseurs</Typography>
                </Box>
              </Box>
              <Button
                component={Link}
                to="/suppliers"
                variant="text"
                sx={{ color: 'white', textDecoration: 'underline' }}
              >
                Voir →
              </Button>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} sm={6} md={3}>
          <Card sx={{ bgcolor: 'info.main', color: 'white', height: '100%' }}>
            <CardContent>
              <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                <ShoppingCartIcon sx={{ fontSize: 40, mr: 2 }} />
                <Box>
                  <Typography variant="h3" fontWeight="bold">{stats.totalOrders}</Typography>
                  <Typography variant="body2">Commandes Client</Typography>
                </Box>
              </Box>
              <Button
                component={Link}
                to="/orders"
                variant="text"
                sx={{ color: 'white', textDecoration: 'underline' }}
              >
                Voir →
              </Button>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} sm={6} md={3}>
          <Card sx={{ bgcolor: 'warning.main', color: 'white', height: '100%' }}>
            <CardContent>
              <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                <LocalShippingIcon sx={{ fontSize: 40, mr: 2 }} />
                <Box>
                  <Typography variant="h3" fontWeight="bold">{stats.totalSupplyOrders}</Typography>
                  <Typography variant="body2">Approvisionnements</Typography>
                </Box>
              </Box>
              <Button
                component={Link}
                to="/supply-orders"
                variant="text"
                sx={{ color: 'white', textDecoration: 'underline' }}
              >
                Voir →
              </Button>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      <Paper sx={{ p: 3, mb: 4 }}>
        <Typography variant="h5" gutterBottom fontWeight="bold" sx={{ mb: 3 }}>
          Alertes
        </Typography>
        <Grid container spacing={2}>
          <Grid item xs={12} md={6}>
            <Alert 
              severity={stats.outOfStockItems > 0 ? 'error' : 'success'}
              icon={<WarningIcon />}
            >
              <AlertTitle><strong>{stats.outOfStockItems} Produits en rupture de stock</strong></AlertTitle>
              {stats.outOfStockItems > 0 && (
                <Button component={Link} to="/inventory?filter=out" size="small" sx={{ mt: 1 }}>
                  Voir les produits
                </Button>
              )}
            </Alert>
          </Grid>

          <Grid item xs={12} md={6}>
            <Alert 
              severity={stats.lowStockItems > 0 ? 'warning' : 'success'}
              icon={<TrendingDownIcon />}
            >
              <AlertTitle><strong>{stats.lowStockItems} Produits en stock bas</strong></AlertTitle>
              {stats.lowStockItems > 0 && (
                <Button component={Link} to="/inventory?filter=low" size="small" sx={{ mt: 1 }}>
                  Voir les produits
                </Button>
              )}
            </Alert>
          </Grid>

          <Grid item xs={12} md={6}>
            <Alert 
              severity={stats.pendingOrders > 0 ? 'info' : 'success'}
              icon={<HourglassEmptyIcon />}
            >
              <AlertTitle><strong>{stats.pendingOrders} Commandes en attente</strong></AlertTitle>
              {stats.pendingOrders > 0 && (
                <Button component={Link} to="/orders?status=PENDING" size="small" sx={{ mt: 1 }}>
                  Traiter les commandes
                </Button>
              )}
            </Alert>
          </Grid>

          <Grid item xs={12} md={6}>
            <Alert 
              severity={stats.pendingSupplyOrders > 0 ? 'info' : 'success'}
              icon={<LocalShippingIcon />}
            >
              <AlertTitle><strong>{stats.pendingSupplyOrders} Approvisionnements en attente</strong></AlertTitle>
              {stats.pendingSupplyOrders > 0 && (
                <Button component={Link} to="/supply-orders?status=PENDING" size="small" sx={{ mt: 1 }}>
                  Gérer les approvisionnements
                </Button>
              )}
            </Alert>
          </Grid>
        </Grid>
      </Paper>

      <Paper sx={{ p: 3 }}>
        <Typography variant="h5" gutterBottom fontWeight="bold" sx={{ mb: 3 }}>
          Actions Rapides
        </Typography>
        <Grid container spacing={2}>
          <Grid item xs={12} sm={6} md={4}>
            <Button
              component={Link}
              to="/products/new"
              variant="outlined"
              fullWidth
              startIcon={<AddIcon />}
              size="large"
            >
              Nouveau Produit
            </Button>
          </Grid>
          <Grid item xs={12} sm={6} md={4}>
            <Button
              component={Link}
              to="/suppliers/new"
              variant="outlined"
              fullWidth
              startIcon={<AddIcon />}
              size="large"
            >
              Nouveau Fournisseur
            </Button>
          </Grid>
          <Grid item xs={12} sm={6} md={4}>
            <Button
              component={Link}
              to="/orders/new"
              variant="outlined"
              fullWidth
              startIcon={<AddIcon />}
              size="large"
            >
              Nouvelle Commande
            </Button>
          </Grid>
          <Grid item xs={12} sm={6} md={4}>
            <Button
              component={Link}
              to="/supply-orders/new"
              variant="outlined"
              fullWidth
              startIcon={<AddIcon />}
              size="large"
            >
              Nouvel Approvisionnement
            </Button>
          </Grid>
          <Grid item xs={12} sm={6} md={4}>
            <Button
              component={Link}
              to="/inventory/new"
              variant="outlined"
              fullWidth
              startIcon={<AddIcon />}
              size="large"
            >
              Ajouter au Stock
            </Button>
          </Grid>
          <Grid item xs={12} sm={6} md={4}>
            <Button
              component={Link}
              to="/inventory"
              variant="outlined"
              fullWidth
              startIcon={<AssessmentIcon />}
              size="large"
            >
              Voir le Stock
            </Button>
          </Grid>
        </Grid>
      </Paper>
    </Box>
  );
}
