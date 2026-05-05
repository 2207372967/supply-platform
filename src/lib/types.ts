export type ProductStatus = "pending" | "approved" | "rejected" | "offline";
export type UserRole = "user" | "supplier" | "admin";
export type OrderStatus =
  | "pending"
  | "confirmed"
  | "shipped"
  | "completed"
  | "cancelled";

export type Supplier = {
  id: string;
  profile_id: string | null;
  name: string;
  contact_name: string | null;
  phone: string | null;
  email: string | null;
  created_at: string;
  updated_at: string;
};

export type Product = {
  id: string;
  supplier_id: string;
  name: string;
  price: number;
  stock: number;
  description: string | null;
  status: ProductStatus;
  rejection_reason: string | null;
  created_at: string;
  updated_at: string;
  suppliers?: Pick<Supplier, "id" | "name" | "phone"> | null;
};

export type Order = {
  id: string;
  user_id: string | null;
  customer_name: string;
  customer_phone: string;
  remark: string | null;
  status: OrderStatus;
  total_amount: number;
  created_at: string;
  updated_at: string;
  order_items?: OrderItem[];
};

export type OrderItem = {
  id: string;
  order_id: string;
  product_id: string;
  supplier_id: string;
  product_name: string;
  unit_price: number;
  quantity: number;
  subtotal: number;
  created_at: string;
  updated_at: string;
  products?: Pick<Product, "id" | "name" | "status"> | null;
  suppliers?: Pick<Supplier, "id" | "name"> | null;
};

export type QueryResult<T> = {
  data: T;
  error: string | null;
};

export type Profile = {
  id: string;
  email: string;
  role: UserRole;
  created_at: string;
};
