import { updateOrderStatusAction, updateProductStatusAction } from "@/app/actions";
import { NoAccess } from "@/components/NoAccess";
import { SubmitButton } from "@/components/SubmitButton";
import {
  Notice,
  OrderStatusBadge,
  PageShell,
  ProductStatusBadge,
  inputClass,
  primaryButtonClass,
  secondaryButtonClass,
} from "@/components/ui";
import {
  formatCurrency,
  formatDateTime,
  orderStatusLabels,
  productStatusLabels,
} from "@/lib/format";
import { getAllOrders, getAllProducts } from "@/lib/data";
import { hasRole, requireProfile } from "@/lib/auth";
import type { OrderStatus, ProductStatus } from "@/lib/types";

export const dynamic = "force-dynamic";

const productStatuses: ProductStatus[] = ["approved", "rejected", "offline"];
const orderStatuses: OrderStatus[] = [
  "pending",
  "confirmed",
  "shipped",
  "completed",
  "cancelled",
];

export default async function AdminPage({
  searchParams,
}: {
  searchParams: Promise<{ notice?: string; error?: string }>;
}) {
  const params = await searchParams;
  const profile = await requireProfile("/admin");

  if (!hasRole(profile, ["admin"])) {
    return (
      <PageShell title="管理员后台" description="只有管理员可以访问。">
        <NoAccess />
      </PageShell>
    );
  }

  const [productsResult, ordersResult] = await Promise.all([
    getAllProducts(),
    getAllOrders(),
  ]);
  const combinedError = params.error ?? productsResult.error ?? ordersResult.error;

  return (
    <PageShell title="管理员后台" description="审核全部商品，并维护订单流转状态。">
      <Notice message={params.notice} />
      <Notice message={combinedError} tone="error" />

      <section className="space-y-5">
        <div className="rounded-lg border border-line bg-panel p-5">
          <h2 className="font-semibold">全部商品</h2>
          {productsResult.data.length === 0 ? (
            <p className="mt-4 rounded-md border border-dashed border-line p-5 text-sm text-muted">
              暂无商品。
            </p>
          ) : (
            <div className="mt-4 overflow-x-auto">
              <table className="w-full min-w-[780px] border-collapse text-left text-sm">
                <thead className="border-b border-line text-muted">
                  <tr>
                    <th className="py-3 pr-4 font-medium">商品</th>
                    <th className="py-3 pr-4 font-medium">供应商</th>
                    <th className="py-3 pr-4 font-medium">价格/库存</th>
                    <th className="py-3 pr-4 font-medium">状态</th>
                    <th className="py-3 pr-4 font-medium">操作</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-line">
                  {productsResult.data.map((product) => (
                    <tr key={product.id}>
                      <td className="py-4 pr-4 align-top">
                        <p className="font-semibold">{product.name}</p>
                        <p className="mt-1 max-w-md text-muted">{product.description || "暂无描述"}</p>
                        {product.rejection_reason ? (
                          <p className="mt-1 text-rose-700">拒绝原因：{product.rejection_reason}</p>
                        ) : null}
                      </td>
                      <td className="py-4 pr-4 align-top">
                        {product.suppliers?.name ?? "未命名供应商"}
                      </td>
                      <td className="py-4 pr-4 align-top">
                        {formatCurrency(product.price)}
                        <br />
                        库存 {product.stock}
                      </td>
                      <td className="py-4 pr-4 align-top">
                        <ProductStatusBadge status={product.status} />
                      </td>
                      <td className="py-4 pr-4 align-top">
                        <div className="flex flex-wrap gap-2">
                          {productStatuses.map((status) => (
                            <form action={updateProductStatusAction} key={status}>
                              <input name="product_id" type="hidden" value={product.id} />
                              <input name="status" type="hidden" value={status} />
                              {status === "rejected" ? (
                                <input
                                  className={`${inputClass} mb-2 w-44`}
                                  name="rejection_reason"
                                  placeholder="拒绝原因"
                                />
                              ) : null}
                              <SubmitButton
                                className={
                                  status === "approved" ? primaryButtonClass : secondaryButtonClass
                                }
                                pendingText="更新中..."
                              >
                                {productStatusLabels[status]}
                              </SubmitButton>
                            </form>
                          ))}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        <div className="rounded-lg border border-line bg-panel p-5">
          <h2 className="font-semibold">全部订单</h2>
          {ordersResult.data.length === 0 ? (
            <p className="mt-4 rounded-md border border-dashed border-line p-5 text-sm text-muted">
              暂无订单。
            </p>
          ) : (
            <div className="mt-4 space-y-4">
              {ordersResult.data.map((order) => (
                <article className="rounded-md border border-line p-4" key={order.id}>
                  <div className="flex flex-col justify-between gap-3 lg:flex-row">
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <h3 className="font-semibold">{order.customer_name}</h3>
                        <OrderStatusBadge status={order.status} />
                      </div>
                      <p className="mt-2 text-sm text-muted">
                        {order.customer_phone} / {formatDateTime(order.created_at)} / 合计{" "}
                        {formatCurrency(order.total_amount)}
                      </p>
                      {order.remark ? (
                        <p className="mt-2 text-sm text-muted">备注：{order.remark}</p>
                      ) : null}
                      <ul className="mt-3 space-y-1 text-sm text-muted">
                        {order.order_items?.map((item) => (
                          <li key={item.id}>
                            {item.product_name} x {item.quantity}，供应商{" "}
                            {item.suppliers?.name ?? "未知"}，小计{" "}
                            {formatCurrency(item.subtotal)}
                          </li>
                        ))}
                      </ul>
                    </div>
                    <div className="flex flex-wrap gap-2 lg:max-w-sm">
                      {orderStatuses.map((status) => (
                        <form action={updateOrderStatusAction} key={status}>
                          <input name="order_id" type="hidden" value={order.id} />
                          <input name="status" type="hidden" value={status} />
                          <SubmitButton
                            className={
                              status === "confirmed" ? primaryButtonClass : secondaryButtonClass
                            }
                            pendingText="更新中..."
                          >
                            {orderStatusLabels[status]}
                          </SubmitButton>
                        </form>
                      ))}
                    </div>
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>
      </section>
    </PageShell>
  );
}
