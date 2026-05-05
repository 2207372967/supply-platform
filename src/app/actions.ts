"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { getServerSupabase } from "@/lib/supabase";
import type { OrderStatus, ProductStatus, Profile, UserRole } from "@/lib/types";

function readText(formData: FormData, key: string) {
  return String(formData.get(key) ?? "").trim();
}

function readNumber(formData: FormData, key: string) {
  const value = Number(formData.get(key));
  return Number.isFinite(value) ? value : 0;
}

function requireText(formData: FormData, key: string, label: string) {
  const value = readText(formData, key);
  if (!value) {
    throw new Error(`请填写${label}。`);
  }
  return value;
}

function encodeStatus(message: string) {
  return encodeURIComponent(message);
}

function cleanNextPath(value: string) {
  return value.startsWith("/") && !value.startsWith("//") ? value : "/shop";
}

async function requireActionProfile(
  roles: UserRole[] | null,
  nextPath: string,
): Promise<{ profile: Profile; supabase: Awaited<ReturnType<typeof getServerSupabase>> }> {
  const supabase = await getServerSupabase(true);
  const {
    data: { user },
    error: userError,
  } = await supabase.auth.getUser();

  if (userError || !user) {
    redirect(`/login?next=${encodeURIComponent(nextPath)}`);
  }

  const { data: profile, error: profileError } = await supabase
    .from("profiles")
    .select("id, email, role, created_at")
    .eq("id", user.id)
    .single();

  if (profileError || !profile) {
    redirect(`/login?next=${encodeURIComponent(nextPath)}&error=${encodeStatus("请先完成登录。")}`);
  }

  const typedProfile = profile as Profile;

  if (roles && !roles.includes(typedProfile.role)) {
    redirect(`${nextPath}?error=${encodeStatus("无权限访问")}`);
  }

  return { profile: typedProfile, supabase };
}

async function ensureSupplierOwner(
  profile: Profile,
  supplierId: string,
  supabase: Awaited<ReturnType<typeof getServerSupabase>>,
) {
  if (profile.role === "admin") {
    return true;
  }

  const { data } = await supabase
    .from("suppliers")
    .select("id")
    .eq("id", supplierId)
    .eq("profile_id", profile.id)
    .maybeSingle();

  return Boolean(data);
}

export async function loginAction(formData: FormData) {
  const email = requireText(formData, "email", "邮箱");
  const password = requireText(formData, "password", "密码");
  const nextPath = cleanNextPath(readText(formData, "next") || "/shop");
  const supabase = await getServerSupabase(true);

  const { error } = await supabase.auth.signInWithPassword({
    email,
    password,
  });

  if (error) {
    redirect(`/login?next=${encodeURIComponent(nextPath)}&error=${encodeStatus(error.message)}`);
  }

  redirect(nextPath);
}

export async function registerAction(formData: FormData) {
  const email = requireText(formData, "email", "邮箱");
  const password = requireText(formData, "password", "密码");
  const nextPath = cleanNextPath(readText(formData, "next") || "/shop");
  const supabase = await getServerSupabase(true);

  const { data, error } = await supabase.auth.signUp({
    email,
    password,
  });

  if (error) {
    redirect(`/login?next=${encodeURIComponent(nextPath)}&error=${encodeStatus(error.message)}`);
  }

  if (data.user) {
    await supabase.from("profiles").upsert({
      id: data.user.id,
      email: data.user.email ?? email,
      role: "user",
    });
  }

  if (!data.session) {
    redirect(
      `/login?next=${encodeURIComponent(nextPath)}&notice=${encodeStatus("注册成功，请检查邮箱验证后登录。")}`,
    );
  }

  redirect(nextPath);
}

export async function logoutAction() {
  const supabase = await getServerSupabase(true);
  await supabase.auth.signOut();
  redirect("/login?notice=已退出登录。");
}

export async function createSupplierAction(formData: FormData) {
  const { profile, supabase } = await requireActionProfile(["supplier", "admin"], "/supplier");
  const name = requireText(formData, "name", "供应商名称");
  const contactName = readText(formData, "contact_name") || null;
  const phone = readText(formData, "phone") || null;
  const email = readText(formData, "email") || null;

  const { data, error } = await supabase
    .from("suppliers")
    .insert({
      profile_id: profile.id,
      name,
      contact_name: contactName,
      phone,
      email,
    })
    .select("id")
    .single();

  if (error) {
    redirect(`/supplier?error=${encodeStatus(error.message)}`);
  }

  redirect(`/supplier?supplier_id=${data.id}&notice=${encodeStatus("供应商已创建。")}`);
}

export async function createProductAction(formData: FormData) {
  const { profile, supabase } = await requireActionProfile(["supplier", "admin"], "/supplier");
  const supplierId = requireText(formData, "supplier_id", "供应商");
  const name = requireText(formData, "name", "商品名称");
  const price = readNumber(formData, "price");
  const stock = Math.trunc(readNumber(formData, "stock"));
  const description = readText(formData, "description") || null;

  if (!(await ensureSupplierOwner(profile, supplierId, supabase))) {
    redirect(`/supplier?error=${encodeStatus("无权限访问")}`);
  }

  if (price < 0 || stock < 0) {
    redirect(
      `/supplier?supplier_id=${supplierId}&error=${encodeStatus("价格和库存不能小于 0。")}`,
    );
  }

  const { error } = await supabase.from("products").insert({
    supplier_id: supplierId,
    name,
    price,
    stock,
    description,
    status: "pending",
  });

  if (error) {
    redirect(`/supplier?supplier_id=${supplierId}&error=${encodeStatus(error.message)}`);
  }

  revalidatePath("/supplier");
  redirect(
    `/supplier?supplier_id=${supplierId}&notice=${encodeStatus("商品已提交，等待管理员审核。")}`,
  );
}

export async function updateProductAction(formData: FormData) {
  const { profile, supabase } = await requireActionProfile(["supplier", "admin"], "/supplier");
  const productId = requireText(formData, "product_id", "商品 ID");
  const supplierId = requireText(formData, "supplier_id", "供应商");
  const name = requireText(formData, "name", "商品名称");
  const price = readNumber(formData, "price");
  const stock = Math.trunc(readNumber(formData, "stock"));
  const description = readText(formData, "description") || null;

  if (!(await ensureSupplierOwner(profile, supplierId, supabase))) {
    redirect(`/supplier?error=${encodeStatus("无权限访问")}`);
  }

  if (price < 0 || stock < 0) {
    redirect(
      `/supplier?supplier_id=${supplierId}&error=${encodeStatus("价格和库存不能小于 0。")}`,
    );
  }

  const { error } = await supabase
    .from("products")
    .update({
      name,
      price,
      stock,
      description,
      status: "pending",
      rejection_reason: null,
    })
    .eq("id", productId)
    .eq("supplier_id", supplierId);

  if (error) {
    redirect(`/supplier?supplier_id=${supplierId}&error=${encodeStatus(error.message)}`);
  }

  revalidatePath("/supplier");
  redirect(
    `/supplier?supplier_id=${supplierId}&notice=${encodeStatus("商品已更新，并重新进入待审核状态。")}`,
  );
}

export async function offlineProductAction(formData: FormData) {
  const { profile, supabase } = await requireActionProfile(["supplier", "admin"], "/supplier");
  const productId = requireText(formData, "product_id", "商品 ID");
  const supplierId = requireText(formData, "supplier_id", "供应商");

  if (!(await ensureSupplierOwner(profile, supplierId, supabase))) {
    redirect(`/supplier?error=${encodeStatus("无权限访问")}`);
  }

  const { error } = await supabase
    .from("products")
    .update({ status: "offline" })
    .eq("id", productId)
    .eq("supplier_id", supplierId);

  if (error) {
    redirect(`/supplier?supplier_id=${supplierId}&error=${encodeStatus(error.message)}`);
  }

  revalidatePath("/supplier");
  revalidatePath("/shop");
  redirect(`/supplier?supplier_id=${supplierId}&notice=${encodeStatus("商品已下架。")}`);
}

export async function submitOrderAction(formData: FormData) {
  const { profile, supabase } = await requireActionProfile(null, "/shop");
  const productId = requireText(formData, "product_id", "商品 ID");
  const customerName = requireText(formData, "customer_name", "姓名");
  const customerPhone = requireText(formData, "customer_phone", "手机号");
  const remark = readText(formData, "remark") || null;
  const quantity = Math.max(1, Math.trunc(readNumber(formData, "quantity")));

  const { data: product, error: productError } = await supabase
    .from("products")
    .select("id, supplier_id, name, price, status")
    .eq("id", productId)
    .eq("status", "approved")
    .single();

  if (productError || !product) {
    redirect(`/shop/${productId}?error=${encodeStatus("商品不存在或未通过审核。")}`);
  }

  const unitPrice = Number(product.price);
  const totalAmount = unitPrice * quantity;

  const { data: order, error: orderError } = await supabase
    .from("orders")
    .insert({
      user_id: profile.id,
      customer_name: customerName,
      customer_phone: customerPhone,
      remark,
      status: "pending",
      total_amount: totalAmount,
    })
    .select("id")
    .single();

  if (orderError) {
    redirect(`/shop/${productId}?error=${encodeStatus(orderError.message)}`);
  }

  const { error: itemError } = await supabase.from("order_items").insert({
    order_id: order.id,
    product_id: product.id,
    supplier_id: product.supplier_id,
    product_name: product.name,
    unit_price: unitPrice,
    quantity,
  });

  if (itemError) {
    await supabase.from("orders").delete().eq("id", order.id).eq("user_id", profile.id);
    redirect(`/shop/${productId}?error=${encodeStatus(itemError.message)}`);
  }

  revalidatePath("/admin");
  revalidatePath("/supplier");
  redirect(`/shop/${productId}?notice=${encodeStatus("订单已提交，等待供应商确认。")}`);
}

export async function updateProductStatusAction(formData: FormData) {
  const { profile, supabase } = await requireActionProfile(["admin"], "/admin");
  const productId = requireText(formData, "product_id", "商品 ID");
  const status = requireText(formData, "status", "商品状态") as ProductStatus;
  const reason = readText(formData, "rejection_reason") || null;

  const { error } = await supabase
    .from("products")
    .update({
      status,
      rejection_reason: status === "rejected" ? reason : null,
    })
    .eq("id", productId);

  if (error) {
    redirect(`/admin?error=${encodeStatus(error.message)}`);
  }

  await supabase.from("admin_logs").insert({
    action: `product_${status}`,
    entity_type: "product",
    entity_id: productId,
    metadata: { reason, actor_id: profile.id },
  });

  revalidatePath("/admin");
  revalidatePath("/shop");
  redirect(`/admin?notice=${encodeStatus("商品状态已更新。")}`);
}

export async function updateOrderStatusAction(formData: FormData) {
  const { profile, supabase } = await requireActionProfile(["admin"], "/admin");
  const orderId = requireText(formData, "order_id", "订单 ID");
  const status = requireText(formData, "status", "订单状态") as OrderStatus;

  const { error } = await supabase.from("orders").update({ status }).eq("id", orderId);

  if (error) {
    redirect(`/admin?error=${encodeStatus(error.message)}`);
  }

  await supabase.from("admin_logs").insert({
    action: `order_${status}`,
    entity_type: "order",
    entity_id: orderId,
    metadata: { actor_id: profile.id },
  });

  revalidatePath("/admin");
  revalidatePath("/supplier");
  redirect(`/admin?notice=${encodeStatus("订单状态已更新。")}`);
}
