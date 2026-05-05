import Link from "next/link";
import type { ReactNode } from "react";
import { logoutAction } from "@/app/actions";
import type { OrderStatus, ProductStatus } from "@/lib/types";
import { orderStatusLabels, productStatusLabels } from "@/lib/format";

const productStatusClasses: Record<ProductStatus, string> = {
  pending: "border-amber-200 bg-amber-50 text-amber-800",
  approved: "border-emerald-200 bg-emerald-50 text-emerald-800",
  rejected: "border-rose-200 bg-rose-50 text-rose-800",
  offline: "border-slate-200 bg-slate-100 text-slate-700",
};

const orderStatusClasses: Record<OrderStatus, string> = {
  pending: "border-amber-200 bg-amber-50 text-amber-800",
  confirmed: "border-sky-200 bg-sky-50 text-sky-800",
  shipped: "border-indigo-200 bg-indigo-50 text-indigo-800",
  completed: "border-emerald-200 bg-emerald-50 text-emerald-800",
  cancelled: "border-slate-200 bg-slate-100 text-slate-700",
};

type ShellProps = {
  title: string;
  description?: string;
  children: ReactNode;
  actions?: ReactNode;
};

export function PageShell({ title, description, children, actions }: ShellProps) {
  return (
    <main className="mx-auto flex min-h-screen w-full max-w-6xl flex-col px-4 py-6 sm:px-6 lg:px-8">
      <nav className="mb-8 flex flex-wrap items-center justify-between gap-3 text-sm text-muted">
        <Link className="font-semibold text-foreground" href="/">
          供货平台 MVP
        </Link>
        <div className="flex flex-wrap gap-3">
          <Link className="hover:text-primary" href="/shop">
            用户端
          </Link>
          <Link className="hover:text-primary" href="/supplier">
            供应商端
          </Link>
          <Link className="hover:text-primary" href="/admin">
            管理员后台
          </Link>
          <form action={logoutAction}>
            <button className="hover:text-primary" type="submit">
              退出登录
            </button>
          </form>
        </div>
      </nav>

      <header className="mb-6 flex flex-col justify-between gap-4 border-b border-line pb-5 md:flex-row md:items-end">
        <div>
          <h1 className="text-2xl font-semibold tracking-normal text-foreground sm:text-3xl">
            {title}
          </h1>
          {description ? (
            <p className="mt-2 max-w-2xl text-sm leading-6 text-muted">{description}</p>
          ) : null}
        </div>
        {actions ? <div className="flex flex-wrap gap-2">{actions}</div> : null}
      </header>

      {children}
    </main>
  );
}

type NoticeProps = {
  message?: string | null;
  tone?: "info" | "error";
};

export function Notice({ message, tone = "info" }: NoticeProps) {
  if (!message) {
    return null;
  }

  return (
    <div
      className={`mb-5 rounded-md border px-4 py-3 text-sm ${
        tone === "error"
          ? "border-rose-200 bg-rose-50 text-rose-800"
          : "border-emerald-200 bg-emerald-50 text-emerald-800"
      }`}
      role={tone === "error" ? "alert" : "status"}
    >
      {message}
    </div>
  );
}

export function ProductStatusBadge({ status }: { status: ProductStatus }) {
  return (
    <span
      className={`inline-flex rounded-full border px-2.5 py-1 text-xs font-medium ${productStatusClasses[status]}`}
    >
      {productStatusLabels[status]}
    </span>
  );
}

export function OrderStatusBadge({ status }: { status: OrderStatus }) {
  return (
    <span
      className={`inline-flex rounded-full border px-2.5 py-1 text-xs font-medium ${orderStatusClasses[status]}`}
    >
      {orderStatusLabels[status]}
    </span>
  );
}

export const inputClass =
  "w-full rounded-md border border-line bg-white px-3 py-2 text-sm outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/15";

export const primaryButtonClass =
  "inline-flex min-h-10 items-center justify-center rounded-md bg-primary px-4 py-2 text-sm font-semibold text-white transition hover:bg-primary-strong disabled:cursor-not-allowed disabled:opacity-60";

export const secondaryButtonClass =
  "inline-flex min-h-10 items-center justify-center rounded-md border border-line bg-white px-4 py-2 text-sm font-semibold text-foreground transition hover:border-primary hover:text-primary disabled:cursor-not-allowed disabled:opacity-60";

export const dangerButtonClass =
  "inline-flex min-h-10 items-center justify-center rounded-md border border-rose-200 bg-rose-50 px-4 py-2 text-sm font-semibold text-rose-700 transition hover:bg-rose-100 disabled:cursor-not-allowed disabled:opacity-60";
