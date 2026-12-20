import type { Localized } from "@/types/catalog";

export type OrderStatus =
  | "pending"
  | "confirmed"
  | "preparing"
  | "shipped"
  | "delivered"
  | "cancelled";

export type PaymentStatus = "pending" | "paid" | "failed" | "refunded";

export type DeliveryStatus =
  | "pending"
  | "processing"
  | "shipped"
  | "delivered"
  | "failed"
  | "returned";

export type PaymentMethod = "cod";

export type OrderSource = "web" | "whatsapp";

export type UserRole = "customer" | "admin";

export type Account = {
  id: string;
  email: string;
  passwordHash: string;
  fullName: string;
  phone: string;
  role: UserRole;
  createdAt: string;
};

export type Address = {
  id: string;
  userId: string;
  fullName: string;
  phone: string;
  city: string;
  address: string;
  postalCode?: string;
  isDefault: boolean;
};

export type OrderItem = {
  productId: string;
  sku: string;
  name: Localized;
  unitPrice: number;
  quantity: number;
  lineTotal: number;
};

export type Order = {
  id: string;
  orderNumber: string;
  trackingToken: string;
  userId: string | null;
  customerName: string;
  customerPhone: string;
  customerEmail: string;
  shippingCity: string;
  shippingAddress: string;
  postalCode: string;
  subtotal: number;
  discountAmount: number;
  deliveryFee: number | null;
  deliveryFeeConfirmed: boolean;
  totalAmount: number;
  currency: "MAD";
  paymentMethod: PaymentMethod;
  paymentStatus: PaymentStatus;
  orderStatus: OrderStatus;
  orderSource: OrderSource;
  customerNote: string;
  items: OrderItem[];
  createdAt: string;
  updatedAt: string;
};

export type Delivery = {
  id: string;
  orderId: string;
  status: DeliveryStatus;
  carrier: string;
  trackingNumber: string;
  shippedAt: string | null;
  deliveredAt: string | null;
};

export type ShippingZone = {
  id: string;
  name: Localized;
  type: "city" | "region" | "national";
  matchValue: string;
};

export type ShippingRate = {
  id: string;
  zoneId: string;
  amount: number;
  minWeightKg?: number;
  maxWeightKg?: number;
  freeAboveAmount?: number;
};

export type StockMovement = {
  id: string;
  productId: string;
  delta: number;
  reason: string;
  createdAt: string;
};

export type OrderStatusHistory = {
  id: string;
  orderId: string;
  status: OrderStatus;
  note: string;
  createdAt: string;
};

export type AdminActivityLog = {
  id: string;
  actorId: string;
  action: string;
  details: string;
  createdAt: string;
};

export type StoreSettings = {
  storeName: string;
  storeCity: string;
  storeCountry: string;
  currency: "MAD";
  whatsappPhone: string;
  whatsappUrl: string;
  shippingScope: "national";
  guestCheckoutEnabled: boolean;
  freeShippingMinAmount: number | null;
};

export type CheckoutInput = {
  customerName: string;
  customerPhone: string;
  customerEmail: string;
  shippingCity: string;
  shippingAddress: string;
  postalCode: string;
  customerNote: string;
  paymentMethod: PaymentMethod;
  orderSource: OrderSource;
  userId: string | null;
};
