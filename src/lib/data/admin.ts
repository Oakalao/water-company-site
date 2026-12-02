import "server-only";
import { requireAdmin } from "@/lib/auth";
import type { OrderStatus, OrderType, ProductCategory, TimeSlot } from "@/lib/constants";
import { productImageUrl } from "@/lib/data/products";
import { createClient } from "@/lib/supabase/server";

// Админы өгөгдөл. Функц БҮР requireAdmin() дуудна (layout-д найдахгүй) + RLS давхар хамгаална.

export const ADMIN_PAGE_SIZE = 20;

export type AdminOrderRow = {
  id: string;
  orderNo: number;
  type: OrderType;
  customerName: string;
  phone: string;
  district: string;
  preferredDate: string;
  totalMnt: number;
  status: OrderStatus;
  createdAt: string;
};

export type AdminOrderDetail = AdminOrderRow & {
  address: string;
  timeSlot: TimeSlot | null;
  note: string | null;
  updatedAt: string;
  items: { id: number; productName: string; quantity: number; unitPriceMnt: number }[];
};

export type AdminMessage = {
  id: number;
  name: string;
  phone: string;
  email: string | null;
  message: string;
  isRead: boolean;
  createdAt: string;
};

export type AdminProduct = {
  id: number;
  slug: string;
  name: string;
  description: string | null;
  category: ProductCategory;
  volumeLiters: number | null;
  priceMnt: number;
  imagePath: string | null;
  imageUrl: string | null;
  isActive: boolean;
  sortOrder: number;
};

const ORDER_LIST_COLUMNS =
  "id, order_no, type, customer_name, phone, district, preferred_date, total_mnt, status, created_at";

type OrderListRow = {
  id: string;
  order_no: number;
  type: string;
  customer_name: string;
  phone: string;
  district: string;
  preferred_date: string;
  total_mnt: number;
  status: string;
  created_at: string;
};

function toOrderRow(row: OrderListRow): AdminOrderRow {
  return {
    id: row.id,
    orderNo: row.order_no,
    type: row.type as OrderType,
    customerName: row.customer_name,
    phone: row.phone,
    district: row.district,
    preferredDate: row.preferred_date,
    totalMnt: row.total_mnt,
    status: row.status as OrderStatus,
    createdAt: row.created_at,
  };
}

function fail(what: string, message: string): never {
  throw new Error(`${what} ачаалж чадсангүй: ${message}`);
}

export async function getDashboard() {
  await requireAdmin();
  const supabase = await createClient();
  const count = { count: "exact", head: true } as const;

  const [newOrders, confirmedOrders, unread, activeProducts, recent] = await Promise.all([
    supabase.from("orders").select("id", count).eq("status", "new"),
    supabase.from("orders").select("id", count).eq("status", "confirmed"),
    supabase.from("contact_messages").select("id", count).eq("is_read", false),
    supabase.from("products").select("id", count).eq("is_active", true),
    supabase.from("orders").select(ORDER_LIST_COLUMNS).eq("status", "new").order("created_at", { ascending: false }).limit(5),
  ]);

  for (const result of [newOrders, confirmedOrders, unread, activeProducts, recent]) {
    if (result.error) fail("Тойм", result.error.message);
  }

  return {
    newOrders: newOrders.count ?? 0,
    confirmedOrders: confirmedOrders.count ?? 0,
    unreadMessages: unread.count ?? 0,
    activeProducts: activeProducts.count ?? 0,
    recentOrders: (recent.data ?? []).map(toOrderRow),
  };
}

export async function listOrders(filter: { status?: OrderStatus; type?: OrderType; page: number }) {
  await requireAdmin();
  const supabase = await createClient();
  const from = (filter.page - 1) * ADMIN_PAGE_SIZE;

  let query = supabase
    .from("orders")
    .select(ORDER_LIST_COLUMNS, { count: "exact" })
    .order("created_at", { ascending: false })
    .range(from, from + ADMIN_PAGE_SIZE - 1);
  if (filter.status) query = query.eq("status", filter.status);
  if (filter.type) query = query.eq("type", filter.type);

  const { data, error, count } = await query;
  if (error) fail("Захиалга", error.message);
  return { rows: data.map(toOrderRow), total: count ?? 0 };
}

export async function getOrder(id: string): Promise<AdminOrderDetail | null> {
  await requireAdmin();
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("orders")
    .select(
      `${ORDER_LIST_COLUMNS}, address, time_slot, note, updated_at, order_items (id, product_name, quantity, unit_price_mnt)`,
    )
    .eq("id", id)
    .maybeSingle();

  if (error) fail("Захиалга", error.message);
  if (!data) return null;

  return {
    ...toOrderRow(data),
    address: data.address,
    timeSlot: data.time_slot as TimeSlot | null,
    note: data.note,
    updatedAt: data.updated_at,
    items: data.order_items
      .map((item) => ({
        id: item.id,
        productName: item.product_name,
        quantity: item.quantity,
        unitPriceMnt: item.unit_price_mnt,
      }))
      .sort((a, b) => a.id - b.id),
  };
}

export async function listMessages(filter: { unreadOnly: boolean; page: number }) {
  await requireAdmin();
  const supabase = await createClient();
  const from = (filter.page - 1) * ADMIN_PAGE_SIZE;

  let query = supabase
    .from("contact_messages")
    .select("id, name, phone, email, message, is_read, created_at", { count: "exact" })
    .order("created_at", { ascending: false })
    .range(from, from + ADMIN_PAGE_SIZE - 1);
  if (filter.unreadOnly) query = query.eq("is_read", false);

  const { data, error, count } = await query;
  if (error) fail("Зурвас", error.message);

  const rows: AdminMessage[] = data.map((row) => ({
    id: row.id,
    name: row.name,
    phone: row.phone,
    email: row.email,
    message: row.message,
    isRead: row.is_read,
    createdAt: row.created_at,
  }));
  return { rows, total: count ?? 0 };
}

const PRODUCT_COLUMNS =
  "id, slug, name, description, category, volume_liters, price_mnt, image_path, is_active, sort_order";

type ProductRow = {
  id: number;
  slug: string;
  name: string;
  description: string | null;
  category: string;
  volume_liters: number | null;
  price_mnt: number;
  image_path: string | null;
  is_active: boolean;
  sort_order: number;
};

function toAdminProduct(row: ProductRow): AdminProduct {
  return {
    id: row.id,
    slug: row.slug,
    name: row.name,
    description: row.description,
    category: row.category as ProductCategory,
    volumeLiters: row.volume_liters,
    priceMnt: row.price_mnt,
    imagePath: row.image_path,
    imageUrl: row.image_path ? productImageUrl(row.image_path) : null,
    isActive: row.is_active,
    sortOrder: row.sort_order,
  };
}

/** Идэвхгүй бүтээгдэхүүн ч орно (админы RLS policy). */
export async function listAllProducts(): Promise<AdminProduct[]> {
  await requireAdmin();
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("products")
    .select(PRODUCT_COLUMNS)
    .order("category")
    .order("sort_order")
    .order("id");
  if (error) fail("Бүтээгдэхүүн", error.message);
  return data.map(toAdminProduct);
}

export async function getProduct(id: number): Promise<AdminProduct | null> {
  await requireAdmin();
  const supabase = await createClient();
  const { data, error } = await supabase.from("products").select(PRODUCT_COLUMNS).eq("id", id).maybeSingle();
  if (error) fail("Бүтээгдэхүүн", error.message);
  return data ? toAdminProduct(data) : null;
}
