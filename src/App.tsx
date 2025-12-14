import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Layout from './components/Layout';
import Dashboard from './pages/Dashboard/Dashboard';
import ProductList from './pages/Products/ProductList';
import SupplierList from './pages/Suppliers/SupplierList';
import OrderList from './pages/Orders/OrderList';
import SupplyOrderList from './pages/SupplyOrders/SupplyOrderList';
import InventoryList from './pages/Inventory/InventoryList';
import './App.css';

function App() {
  return (
    <Router>
      <Layout>
        <Routes>
          <Route path="/" element={<Dashboard />} />
          <Route path="/products" element={<ProductList />} />
          <Route path="/suppliers" element={<SupplierList />} />
          <Route path="/orders" element={<OrderList />} />
          <Route path="/supply-orders" element={<SupplyOrderList />} />
          <Route path="/inventory" element={<InventoryList />} />
        </Routes>
      </Layout>
    </Router>
  );
}

export default App;
