// Product Types
export interface Unit {
  id?: string;
  name: string;
  description?: string;
  quantity?: number;
  isActive?: boolean;
  conversionFactor?: number;
}

export interface PriceTier {
  id?: string;
  unit: string;
  unitPrice: number;
}

export interface ProductPrice {
  id?: string;
  productId: string;
  unit?: Unit;
  unitId?: string;
  unitPrice: number;
  isActive?: boolean;
}

export interface Product {
  id?: number;
  name: string;
  description: string;
  sku: string;
  price: number;
  unit?: string;
  priceTiers?: PriceTier[];
  supplierId?: number;
  category: string;
  createdAt?: string;
  updatedAt?: string;
}

// Supplier Types
export enum SupplierStatus {
  ACTIVE = 'ACTIVE',
  INACTIVE = 'INACTIVE',
  SUSPENDED = 'SUSPENDED'
}

export interface Supplier {
  id?: number;
  name: string;
  email: string;
  phone: string;
  address: string;
  country: string;
  contactPerson?: string;
  notes?: string;
  status: SupplierStatus;
  createdAt?: string;
  updatedAt?: string;
}

// Inventory Types
export interface Inventory {
  id?: number;
  productId: number;
  quantityInStock: number;
  minimumStock: number;
  maximumStock: number;
  reorderPoint: number;
  location: string;
  lastRestocked?: string;
  createdAt?: string;
  updatedAt?: string;
}

export enum AdjustmentType {
  RESTOCK = 'RESTOCK',
  SALE = 'SALE',
  DAMAGE = 'DAMAGE',
  RETURN = 'RETURN'
}

// Order Types
export enum OrderStatus {
  PENDING = 'PENDING',
  CONFIRMED = 'CONFIRMED',
  SHIPPED = 'SHIPPED',
  DELIVERED = 'DELIVERED',
  CANCELLED = 'CANCELLED'
}

export interface OrderItem {
  id?: number;
  productId: number;
  quantity: number;
  unitPrice: number;
}

export interface Order {
  id?: number;
  orderNumber: string;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  shippingAddress: string;
  status: OrderStatus;
  totalAmount: number;
  discount?: number;
  finalAmount: number;
  items: OrderItem[];
  notes?: string;
  orderDate?: string;
  createdAt?: string;
  updatedAt?: string;
}

// Supply Order Types
export enum SupplyOrderStatus {
  PENDING = 'PENDING',
  CONFIRMED = 'CONFIRMED',
  DELIVERED = 'DELIVERED',
  CANCELLED = 'CANCELLED'
}

export interface SupplyOrderItem {
  id?: number;
  productId: number;
  quantity: number;
  unitPrice: number;
}

export interface SupplyOrder {
  id?: number;
  orderNumber: string;
  supplierId: number;
  orderDate: string;
  expectedDeliveryDate: string;
  actualDeliveryDate?: string;
  status: SupplyOrderStatus;
  totalAmount: number;
  items: SupplyOrderItem[];
  notes?: string;
  createdAt?: string;
  updatedAt?: string;
}
