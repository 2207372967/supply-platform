import { getServerSupabase, isSupabaseConfigured } from "@/lib/supabase";
import type { Order, Product, Profile, QueryResult, Supplier } from "@/lib/types";

const configError = "请先复制 .env.local.example 为 .env.local，并填写 Supabase 环境变量。";

function emptyResult<T>(data: T, error: string | null = null): QueryResult<T> {
  return { data, error };
}

function errorMessage(error: unknown) {
  return error instanceof Error ? error.message : "请求 Supabase 时发生未知错误。";
}

export async function getApprovedProducts(): Promise<QueryResult<Product[]>> {
  if (!isSupabaseConfigured()) {
    return emptyResult([], configError);
  }

  try {
    const supabase = await getServerSupabase();
    const { data, error } = await supabase
      .from("products")
      .select("*, suppliers(id, name, phone)")
      .eq("status", "approved")
      .order("created_at", { ascending: false });

    if (error) {
      return emptyResult([], error.message);
    }

    return emptyResult((data ?? []) as Product[]);
  } catch (error) {
    return emptyResult([], errorMessage(error));
  }
}

export async function getProductById(id: string): Promise<QueryResult<Product | null>> {
  if (!isSupabaseConfigured()) {
    return emptyResult(null, configError);
  }

  try {
    const supabase = await getServerSupabase();
    const { data, error } = await supabase
      .from("products")
      .select("*, suppliers(id, name, phone)")
      .eq("id", id)
      .eq("status", "approved")
      .single();

    if (error) {
      return emptyResult(null, error.message);
    }

    return emptyResult(data as Product);
  } catch (error) {
    return emptyResult(null, errorMessage(error));
  }
}

export async function getSuppliers(profile: Profile): Promise<QueryResult<Supplier[]>> {
  if (!isSupabaseConfigured()) {
    return emptyResult([], configError);
  }

  try {
    const supabase = await getServerSupabase();
    let query = supabase
      .from("suppliers")
      .select("*")
      .order("created_at", { ascending: false });

    if (profile.role !== "admin") {
      query = query.eq("profile_id", profile.id);
    }

    const { data, error } = await query;

    if (error) {
      return emptyResult([], error.message);
    }

    return emptyResult((data ?? []) as Supplier[]);
  } catch (error) {
    return emptyResult([], errorMessage(error));
  }
}

export async function getSupplierProducts(
  profile: Profile,
  supplierId?: string,
): Promise<QueryResult<Product[]>> {
  if (!supplierId) {
    return emptyResult([]);
  }

  if (!isSupabaseConfigured()) {
    return emptyResult([], configError);
  }

  try {
    const supabase = await getServerSupabase();

    if (profile.role !== "admin") {
      const { data: supplier } = await supabase
        .from("suppliers")
        .select("id")
        .eq("id", supplierId)
        .eq("profile_id", profile.id)
        .maybeSingle();

      if (!supplier) {
        return emptyResult([]);
      }
    }

    const { data, error } = await supabase
      .from("products")
      .select("*, suppliers(id, name, phone)")
      .eq("supplier_id", supplierId)
      .order("created_at", { ascending: false });

    if (error) {
      return emptyResult([], error.message);
    }

    return emptyResult((data ?? []) as Product[]);
  } catch (error) {
    return emptyResult([], errorMessage(error));
  }
}

export async function getSupplierOrders(
  profile: Profile,
  supplierId?: string,
): Promise<QueryResult<Order[]>> {
  if (!supplierId) {
    return emptyResult([]);
  }

  if (!isSupabaseConfigured()) {
    return emptyResult([], configError);
  }

  try {
    const supabase = await getServerSupabase();

    if (profile.role !== "admin") {
      const { data: supplier } = await supabase
        .from("suppliers")
        .select("id")
        .eq("id", supplierId)
        .eq("profile_id", profile.id)
        .maybeSingle();

      if (!supplier) {
        return emptyResult([]);
      }
    }

    const { data, error } = await supabase
      .from("orders")
      .select("*, order_items!inner(*, products(id, name, status), suppliers(id, name))")
      .eq("order_items.supplier_id", supplierId)
      .order("created_at", { ascending: false });

    if (error) {
      return emptyResult([], error.message);
    }

    const orders = ((data ?? []) as Order[]).filter(
      (order) => order.order_items && order.order_items.length > 0,
    );

    return emptyResult(orders);
  } catch (error) {
    return emptyResult([], errorMessage(error));
  }
}

export async function getAllProducts(): Promise<QueryResult<Product[]>> {
  if (!isSupabaseConfigured()) {
    return emptyResult([], configError);
  }

  try {
    const supabase = await getServerSupabase();
    const { data, error } = await supabase
      .from("products")
      .select("*, suppliers(id, name, phone)")
      .order("created_at", { ascending: false });

    if (error) {
      return emptyResult([], error.message);
    }

    return emptyResult((data ?? []) as Product[]);
  } catch (error) {
    return emptyResult([], errorMessage(error));
  }
}

export async function getAllOrders(): Promise<QueryResult<Order[]>> {
  if (!isSupabaseConfigured()) {
    return emptyResult([], configError);
  }

  try {
    const supabase = await getServerSupabase();
    const { data, error } = await supabase
      .from("orders")
      .select("*, order_items(*, products(id, name, status), suppliers(id, name))")
      .order("created_at", { ascending: false });

    if (error) {
      return emptyResult([], error.message);
    }

    return emptyResult((data ?? []) as Order[]);
  } catch (error) {
    return emptyResult([], errorMessage(error));
  }
}
