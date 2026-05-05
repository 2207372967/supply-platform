import {
  createProductAction,
  createSupplierAction,
  offlineProductAction,
  updateProductAction,
} from "@/app/actions";
import { SubmitButton } from "@/components/SubmitButton";
import { NoAccess } from "@/components/NoAccess";
import {
  Notice,
  OrderStatusBadge,
  PageShell,
  ProductStatusBadge,
  dangerButtonClass,
  inputClass,
  primaryButtonClass,
  secondaryButtonClass,
} from "@/components/ui";
import { formatCurrency, formatDateTime } from "@/lib/format";
import { getSupplierOrders, getSupplierProducts, getSuppliers } from "@/lib/data";
import { hasRole, requireProfile } from "@/lib/auth";

export const dynamic = "force-dynamic";

export default async function SupplierPage({
  searchParams,
}: {
  searchParams: Promise<{ supplier_id?: string; notice?: string; error?: string }>;
}) {
  const params = await searchParams;
  const profile = await requireProfile("/supplier");

  if (!hasRole(profile, ["supplier", "admin"])) {
    return (
      <PageShell title="供应商后台" description="只有供应商和管理员可以访问。">
        <NoAccess />
      </PageShell>
    );
  }

  const suppliersResult = await getSuppliers(profile);
  const requestedSupplierId = params.supplier_id;
  const activeSupplierId =
    requestedSupplierId &&
    suppliersResult.data.some((supplier) => supplier.id === requestedSupplierId)
      ? requestedSupplierId
      : suppliersResult.data[0]?.id;
  const [productsResult, ordersResult] = await Promise.all([
    getSupplierProducts(profile, activeSupplierId),
    getSupplierOrders(profile, activeSupplierId),
  ]);

  const combinedError =
    params.error ?? suppliersResult.error ?? productsResult.error ?? ordersResult.error;

  return (
    <PageShell
      title="供应商后台"
      description="开发阶段用选择供应商来模拟登录。新增或编辑商品后会进入待审核状态。"
    >
      <Notice message={params.notice} />
      <Notice message={combinedError} tone="error" />

      <section className="grid gap-5 lg:grid-cols-[320px_1fr]">
        <aside className="space-y-5">
          <form className="rounded-lg border border-line bg-panel p-5">
            <h2 className="font-semibold">当前供应商</h2>
            <label className="mt-4 block text-sm font-medium">
              选择供应商
              <select
                className={`${inputClass} mt-2`}
                defaultValue={activeSupplierId}
                name="supplier_id"
              >
                {suppliersResult.data.map((supplier) => (
                  <option key={supplier.id} value={supplier.id}>
                    {supplier.name}
                  </option>
                ))}
              </select>
            </label>
            <button className={`${secondaryButtonClass} mt-4 w-full`} type="submit">
              切换
            </button>
          </form>

          <form action={createSupplierAction} className="rounded-lg border border-line bg-panel p-5">
            <h2 className="font-semibold">新增供应商</h2>
            <label className="mt-4 block text-sm font-medium">
              供应商名称
              <input className={`${inputClass} mt-2`} name="name" required />
            </label>
            <label className="mt-4 block text-sm font-medium">
              联系人
              <input className={`${inputClass} mt-2`} name="contact_name" />
            </label>
            <label className="mt-4 block text-sm font-medium">
              手机号
              <input className={`${inputClass} mt-2`} name="phone" />
            </label>
            <label className="mt-4 block text-sm font-medium">
              邮箱
              <input className={`${inputClass} mt-2`} name="email" type="email" />
            </label>
            <SubmitButton className={`${primaryButtonClass} mt-4 w-full`}>
              创建供应商
            </SubmitButton>
          </form>
        </aside>

        <div className="space-y-5">
          {activeSupplierId ? (
            <form action={createProductAction} className="rounded-lg border border-line bg-panel p-5">
              <div className="flex items-center justify-between gap-3">
                <h2 className="font-semibold">新增商品</h2>
                <span className="text-sm text-muted">提交后待审核</span>
              </div>
              <input name="supplier_id" type="hidden" value={activeSupplierId} />
              <div className="mt-4 grid gap-4 md:grid-cols-2">
                <label className="block text-sm font-medium">
                  商品名称
                  <input className={`${inputClass} mt-2`} name="name" required />
                </label>
                <label className="block text-sm font-medium">
                  价格
                  <input
                    className={`${inputClass} mt-2`}
                    min={0}
                    name="price"
                    required
                    step="0.01"
                    type="number"
                  />
                </label>
                <label className="block text-sm font-medium">
                  库存
                  <input
                    className={`${inputClass} mt-2`}
                    min={0}
                    name="stock"
                    required
                    type="number"
                  />
                </label>
                <label className="block text-sm font-medium md:col-span-2">
                  描述
                  <textarea className={`${inputClass} mt-2 min-h-24`} name="description" />
                </label>
              </div>
              <SubmitButton
                className={`${primaryButtonClass} mt-4`}
                pendingText="提交审核中..."
              >
                新增商品
              </SubmitButton>
            </form>
          ) : (
            <div className="rounded-lg border border-dashed border-line bg-panel p-8 text-sm text-muted">
              请先创建供应商，再新增商品。
            </div>
          )}

          <section className="rounded-lg border border-line bg-panel p-5">
            <h2 className="font-semibold">我的商品</h2>
            {productsResult.data.length === 0 ? (
              <p className="mt-4 rounded-md border border-dashed border-line p-5 text-sm text-muted">
                暂无商品，请先新增商品。
              </p>
            ) : (
              <div className="mt-4 space-y-4">
                {productsResult.data.map((product) => (
                  <article className="rounded-md border border-line p-4" key={product.id}>
                    <div className="flex flex-col justify-between gap-3 sm:flex-row">
                      <div>
                        <div className="flex flex-wrap items-center gap-2">
                          <h3 className="font-semibold">{product.name}</h3>
                          <ProductStatusBadge status={product.status} />
                        </div>
                        <p className="mt-2 text-sm text-muted">
                          {formatCurrency(product.price)} / 库存 {product.stock}
                        </p>
                        <p className="mt-2 text-sm leading-6 text-muted">
                          {product.description || "暂无描述"}
                        </p>
                        {product.rejection_reason ? (
                          <p className="mt-2 text-sm text-rose-700">
                            拒绝原因：{product.rejection_reason}
                          </p>
                        ) : null}
                      </div>
                      <form action={offlineProductAction}>
                        <input name="product_id" type="hidden" value={product.id} />
                        <input name="supplier_id" type="hidden" value={activeSupplierId ?? ""} />
                        <SubmitButton className={dangerButtonClass} pendingText="下架中...">
                          下架
                        </SubmitButton>
                      </form>
                    </div>

                    <details className="mt-4 rounded-md bg-slate-50 p-4">
                      <summary className="cursor-pointer text-sm font-semibold">编辑商品</summary>
                      <form action={updateProductAction} className="mt-4 grid gap-4 md:grid-cols-2">
                        <input name="product_id" type="hidden" value={product.id} />
                        <input name="supplier_id" type="hidden" value={activeSupplierId ?? ""} />
                        <label className="block text-sm font-medium">
                          商品名称
                          <input
                            className={`${inputClass} mt-2`}
                            defaultValue={product.name}
                            name="name"
                            required
                          />
                        </label>
                        <label className="block text-sm font-medium">
                          价格
                          <input
                            className={`${inputClass} mt-2`}
                            defaultValue={product.price}
                            min={0}
                            name="price"
                            required
                            step="0.01"
                            type="number"
                          />
                        </label>
                        <label className="block text-sm font-medium">
                          库存
                          <input
                            className={`${inputClass} mt-2`}
                            defaultValue={product.stock}
                            min={0}
                            name="stock"
                            required
                            type="number"
                          />
                        </label>
                        <label className="block text-sm font-medium md:col-span-2">
                          描述
                          <textarea
                            className={`${inputClass} mt-2 min-h-24`}
                            defaultValue={product.description ?? ""}
                            name="description"
                          />
                        </label>
                        <SubmitButton className={secondaryButtonClass} pendingText="保存中...">
                          保存修改
                        </SubmitButton>
                      </form>
                    </details>
                  </article>
                ))}
              </div>
            )}
          </section>

          <section className="rounded-lg border border-line bg-panel p-5">
            <h2 className="font-semibold">收到的订单</h2>
            {ordersResult.data.length === 0 ? (
              <p className="mt-4 rounded-md border border-dashed border-line p-5 text-sm text-muted">
                暂无订单。
              </p>
            ) : (
              <div className="mt-4 space-y-4">
                {ordersResult.data.map((order) => (
                  <article className="rounded-md border border-line p-4" key={order.id}>
                    <div className="flex flex-col justify-between gap-3 sm:flex-row">
                      <div>
                        <div className="flex flex-wrap items-center gap-2">
                          <h3 className="font-semibold">{order.customer_name}</h3>
                          <OrderStatusBadge status={order.status} />
                        </div>
                        <p className="mt-2 text-sm text-muted">
                          {order.customer_phone} / {formatDateTime(order.created_at)}
                        </p>
                        {order.remark ? (
                          <p className="mt-2 text-sm text-muted">备注：{order.remark}</p>
                        ) : null}
                      </div>
                      <p className="text-base font-semibold text-primary">
                        {formatCurrency(order.total_amount)}
                      </p>
                    </div>
                    <ul className="mt-3 space-y-2 text-sm text-muted">
                      {order.order_items?.map((item) => (
                        <li key={item.id}>
                          {item.product_name} x {item.quantity}，小计{" "}
                          {formatCurrency(item.subtotal)}
                        </li>
                      ))}
                    </ul>
                  </article>
                ))}
              </div>
            )}
          </section>
        </div>
      </section>
    </PageShell>
  );
}
