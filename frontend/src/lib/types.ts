export type Room = "LIVING" | "BEDROOM" | "DINING" | "STUDY";

export type Product = {
  id: string;
  slug: string;
  name: string;
  description: string;
  room: Room;
  category: string;
  lengthCm: number;
  widthCm: number;
  heightCm: number;
  material: string;
  finish: string;
  price: number;
  stock: number;
  imageUrl: string | null;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
};

export type User = { id: string; name: string; email: string; role: "USER" | "ADMIN" };

export type CartLine = {
  id: string;
  quantity: number;
  assembly: boolean;
  product: Product;
  itemTotal: number;
  assemblyFee: number;
  lineTotal: number;
};

export type Cart = {
  items: CartLine[];
  count: number;
  subtotal: number;
  assemblyFee: number;
  total: number;
  assemblyFeePerUnit: number;
};

export type OrderStatus = "PENDING_PAYMENT" | "PLACED" | "SHIPPED" | "DELIVERED" | "CANCELLED";

export type OrderItem = {
  id: string;
  productId: string;
  productName: string;
  unitPrice: number;
  quantity: number;
  assembly: boolean;
  assemblyFee: number;
  lineTotal: number;
  product?: { slug: string; imageUrl: string | null; category: string; room: Room };
};

export type Order = {
  id: string;
  orderNumber: string;
  status: OrderStatus;
  paymentStatus: "PENDING" | "PAID" | "FAILED" | "REFUNDED";
  paymentProvider: "STRIPE" | "SIMULATED";
  paymentRef: string | null;
  fullName: string;
  phone: string;
  addressLine: string;
  city: string;
  pincode: string;
  subtotal: number;
  assemblyFee: number;
  total: number;
  expectedDeliveryFrom: string;
  expectedDeliveryTo: string;
  paidAt: string | null;
  deliveredAt: string | null;
  createdAt: string;
  items: OrderItem[];
  user?: { name: string; email: string };
};

export type PincodeResult = {
  serviceable: boolean;
  code: string;
  city?: string;
  state?: string;
  deliveryFrom?: string;
  deliveryTo?: string;
  message: string;
};

export type Pincode = { id: string; code: string; city: string; state: string; active: boolean };
