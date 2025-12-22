import axios from 'axios';
import type {
  Product,
  Supplier,
  Inventory,
  Order,
  SupplyOrder,
  AdjustmentType,
  OrderStatus,
  SupplyOrderStatus,
  ProductPrice,
} from '../types';

// Use relative path for proxy to work
const API_BASE_URL = '';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Product API
export const productApi = {
  getAll: (page = 0, size = 10) => api.get(`/api/products?page=${page}&size=${size}`),
  getById: (id: number) => api.get<Product>(`/api/products/${id}`),
  getBySku: (sku: string) => api.get<Product>(`/api/products/sku/${sku}`),
  getByCategory: (category: string, page = 0, size = 10) => api.get(`/api/products/category/${category}?page=${page}&size=${size}`),
  search: (name: string, page = 0, size = 10) => api.get(`/api/products/search?name=${name}&page=${page}&size=${size}`),
  create: (product: Product) => api.post<Product>('/api/products', product),
  update: (id: number, product: Product) => api.put<Product>(`/api/products/${id}`, product),
  delete: (id: number) => api.delete(`/api/products/${id}`),
};

// Unit API
export const unitApi = {
  getAll: () => api.get('/api/units'),
  getActive: () => api.get('/api/units?active=true'),
  getById: (id: string) => api.get(`/api/units/${id}`),
  create: (unit: { name: string; description?: string; isActive?: boolean; conversionFactor?: number }) => 
    api.post('/api/units', unit),
  update: (id: string, unit: any) => api.put(`/api/units/${id}`, unit),
  delete: (id: string) => api.delete(`/api/units/${id}`),
};

// Product Price API
export const productPriceApi = {
  create: (productPrice: ProductPrice) => api.post<ProductPrice>('/api/product-prices', productPrice),
  update: (id: string, productPrice: ProductPrice) => api.put<ProductPrice>(`/api/product-prices/${id}`, productPrice),
  delete: (id: string) => api.delete(`/api/product-prices/${id}`),
  getByProductId: (productId: string) => api.get<ProductPrice[]>(`/api/product-prices/product/${productId}`),
};

// Supplier API
export const supplierApi = {
  getAll: () => api.get<Supplier[]>('/api/suppliers'),
  getById: (id: number) => api.get<Supplier>(`/api/suppliers/${id}`),
  getActive: () => api.get<Supplier[]>('/api/suppliers/active'),
  search: (name: string) => api.get<Supplier[]>(`/api/suppliers/search?name=${name}`),
  create: (supplier: Supplier) => api.post<Supplier>('/api/suppliers', supplier),
  update: (id: number, supplier: Supplier) => api.put<Supplier>(`/api/suppliers/${id}`, supplier),
  delete: (id: number) => api.delete(`/api/suppliers/${id}`),
};

// Inventory API
export const inventoryApi = {
  getAll: () => api.get<Inventory[]>('/api/inventory'),
  getById: (id: number) => api.get<Inventory>(`/api/inventory/${id}`),
  getByProductId: (productId: number) => api.get<Inventory>(`/api/inventory/product/${productId}`),
  getLowStock: () => api.get<Inventory[]>('/api/inventory/low-stock'),
  getOutOfStock: () => api.get<Inventory[]>('/api/inventory/out-of-stock'),
  create: (inventory: Inventory) => api.post<Inventory>('/api/inventory', inventory),
  update: (id: number, inventory: Inventory) => api.put<Inventory>(`/api/inventory/${id}`, inventory),
  adjustStock: (productId: number, quantity: number, type: AdjustmentType) =>
    api.post(`/api/inventory/adjust?productId=${productId}&quantity=${quantity}&type=${type}`),
  delete: (id: number) => api.delete(`/api/inventory/${id}`),
};

// Order API
export const orderApi = {
  getAll: () => api.get<Order[]>('/api/orders'),
  getById: (id: number) => api.get<Order>(`/api/orders/${id}`),
  getByCustomerEmail: (email: string) => api.get<Order[]>(`/api/orders/customer/${email}`),
  getByStatus: (status: OrderStatus) => api.get<Order[]>(`/api/orders/status/${status}`),
  create: (order: Order) => api.post<Order>('/api/orders', order),
  update: (id: number, order: Order) => api.put<Order>(`/api/orders/${id}`, order),
  updateStatus: (id: number, status: OrderStatus) => api.patch(`/api/orders/${id}/status?status=${status}`),
  cancel: (id: number) => api.post(`/api/orders/${id}/cancel`),
  delete: (id: number) => api.delete(`/api/orders/${id}`),
};

// Supply Order API
export const supplyOrderApi = {
  getAll: () => api.get<SupplyOrder[]>('/api/supply-orders'),
  getById: (id: number) => api.get<SupplyOrder>(`/api/supply-orders/${id}`),
  getBySupplier: (supplierId: number) => api.get<SupplyOrder[]>(`/api/supply-orders/supplier/${supplierId}`),
  getByStatus: (status: SupplyOrderStatus) => api.get<SupplyOrder[]>(`/api/supply-orders/status/${status}`),
  create: (supplyOrder: SupplyOrder) => api.post<SupplyOrder>('/api/supply-orders', supplyOrder),
  update: (id: number, supplyOrder: SupplyOrder) => api.put<SupplyOrder>(`/api/supply-orders/${id}`, supplyOrder),
  deliver: (id: number, deliveryDate: string) => api.post(`/api/supply-orders/${id}/deliver?deliveryDate=${deliveryDate}`),
  delete: (id: number) => api.delete(`/api/supply-orders/${id}`),
};

export default api;
