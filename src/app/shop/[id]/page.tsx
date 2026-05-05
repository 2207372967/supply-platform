import Link from "next/link";
import { notFound } from "next/navigation";
import { submitOrderAction } from "@/app/actions";
import { SubmitButton } from "@/components/SubmitButton";
import {
  Notice,
  PageShell,
  inputClass,
  primaryButtonClass,
  secondaryButtonClass,
} from "@/components/ui";
import { formatCurrency } from "@/lib/format";
import { getProductById } from "@/lib/data";
import { requireProfile } from "@/lib/auth";

export const dynamic = "force-dynamic";

export default async function ProductDetailPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ notice?: string; error?: string }>;
}) {
  const { id } = await params;
  const query = await searchParams;
  await requireProfile(`/shop/${id}`);
  const { data: product, error } = await getProductById(id);

  if (!product && !error) {
    notFound();
  }

  return (
    <PageShell
      title={product?.name ?? "商品详情"}
      description="确认商品信息后填写订单。订单会进入待确认状态。"
      actions={
        <Link className={secondaryButtonClass} href="/shop">
          返回商品列表
        </Link>
      }
    >
      <Notice message={query.notice} />
      <Notice message={query.error ?? error} tone="error" />

      {product ? (
        <section className="grid gap-6 lg:grid-cols-[1fr_380px]">
          <div className="rounded-lg border border-line bg-panel p-5">
            <div className="grid gap-4 sm:grid-cols-3">
              <div>
                <p className="text-sm text-muted">价格</p>
                <p className="mt-1 text-xl font-semibold text-primary">
                  {formatCurrency(product.price)}
                </p>
              </div>
              <div>
                <p className="text-sm text-muted">库存</p>
                <p className="mt-1 text-xl font-semibold">{product.stock}</p>
              </div>
              <div>
                <p className="text-sm text-muted">供应商</p>
                <p className="mt-1 text-xl font-semibold">
                  {product.suppliers?.name ?? "未命名供应商"}
                </p>
              </div>
            </div>
            <div className="mt-6 border-t border-line pt-5">
              <h2 className="font-semibold">商品描述</h2>
              <p className="mt-3 whitespace-pre-wrap text-sm leading-7 text-muted">
                {product.description || "暂无描述"}
              </p>
            </div>
          </div>

          <form
            action={submitOrderAction}
            className="rounded-lg border border-line bg-panel p-5 shadow-sm"
          >
            <h2 className="text-lg font-semibold">提交订单</h2>
            <input name="product_id" type="hidden" value={product.id} />

            <label className="mt-5 block text-sm font-medium">
              姓名
              <input className={`${inputClass} mt-2`} name="customer_name" required />
            </label>
            <label className="mt-4 block text-sm font-medium">
              手机号
              <input className={`${inputClass} mt-2`} name="customer_phone" required />
            </label>
            <label className="mt-4 block text-sm font-medium">
              数量
              <input
                className={`${inputClass} mt-2`}
                defaultValue={1}
                min={1}
                name="quantity"
                required
                type="number"
              />
            </label>
            <label className="mt-4 block text-sm font-medium">
              备注
              <textarea className={`${inputClass} mt-2 min-h-24`} name="remark" />
            </label>
            <SubmitButton className={`${primaryButtonClass} mt-5 w-full`} pendingText="提交中...">
              提交订单
            </SubmitButton>
          </form>
        </section>
      ) : null}
    </PageShell>
  );
}
