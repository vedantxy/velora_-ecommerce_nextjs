export type UserRole = "USER" | "ADMIN";

export type OrderStatus =
  | "PENDING"
  | "CONFIRMED"
  | "SHIPPED"
  | "DELIVERED"
  | "CANCELLED"
  | "REJECTED"
  | "RETURN_REQUESTED"
  | "RETURNED"
  | "RETURN_REJECTED";

export interface ActionResult<T = undefined> {
  success: boolean;
  message: string;
  fieldErrors?: Record<string, string[] | undefined>;
  data?: T;
}

export interface ProductDTO {
  _id: string;
  name: string;
  description: string;
  price: number;
  stock: number;
  category: string;
  subCategory: string;
  brand: string;
  images: string[];
  variants: string[];
  rating: number;
  numReviews: number;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface CartItemDTO {
  productId: string;
  name: string;
  price: number;
  image: string;
  variant: string;
  quantity: number;
  stock: number;
}

export interface ShippingAddressDTO {
  fullName: string;
  phone: string;
  addressLine: string;
  city: string;
  state: string;
  pincode: string;
}

export interface OrderItemDTO {
  product: string;
  name: string;
  image: string;
  price: number;
  variant: string;
  quantity: number;
}

export interface OrderStatusHistoryDTO {
  status: OrderStatus;
  changedBy: string;
  changedByName?: string;
  role: UserRole;
  note?: string;
  changedAt: string;
}

export interface OrderDTO {
  _id: string;
  orderNumber: string;
  user: {
    _id: string;
    name: string;
    email: string;
  };
  items: OrderItemDTO[];
  shippingAddress: ShippingAddressDTO;
  subtotal: number;
  shippingFee: number;
  total: number;
  paymentMethod: "COD";
  status: OrderStatus;
  statusHistory: OrderStatusHistoryDTO[];
  deliveredAt?: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface ReviewDTO {
  _id: string;
  product: string;
  user: {
    _id: string;
    name: string;
    image?: string;
  };
  rating: number;
  comment: string;
  verifiedPurchase: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface DashboardStatsDTO {
  orders: {
    total: number;
    pending: number;
    inProgress: number;
    delivered: number;
    cancelledOrRejected: number;
    returnRequested: number;
  };
  revenue: {
    today: number;
    yesterday: number;
    thisWeek: number;
    lastWeek: number;
    thisMonth: number;
    total: number;
    last7Days: { label: string; date: string; amount: number }[];
  };
  catalog: {
    totalProducts: number;
    totalCustomers: number;
    lowStockProducts: ProductDTO[];
  };
  recentOrders: OrderDTO[];
}
