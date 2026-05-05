import type { OrderStatus, ProductStatus } from "@/lib/types";

export const productStatusLabels: Record<ProductStatus, string> = {
  pending: "待审核",
  approved: "已通过",
  rejected: "已拒绝",
  offline: "已下架",
};

export const orderStatusLabels: Record<OrderStatus, string> = {
  pending: "待确认",
  confirmed: "已确认",
  shipped: "已发货",
  completed: "已完成",
  cancelled: "已取消",
};

export function formatCurrency(value: number) {
  return new Intl.NumberFormat("zh-CN", {
    style: "currency",
    currency: "CNY",
  }).format(value);
}

export function formatDateTime(value: string) {
  return new Intl.DateTimeFormat("zh-CN", {
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
  }).format(new Date(value));
}
