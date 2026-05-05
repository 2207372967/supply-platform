import Link from "next/link";
import { PageShell, Notice, secondaryButtonClass } from "@/components/ui";
import { formatCurrency } from "@/lib/format";
import { getApprovedProducts } from "@/lib/data";
import { requireProfile } from "@/lib/auth";

export const dynamic = "force-dynamic";

export default async function ShopPage({
  searchParams,
}: {
  searchParams: Promise<{ notice?: string; error?: string }>;
}) {
  const params = await searchParams;
  await requireProfile("/shop");
  const { data: products, error } = await getApprovedProducts();

  return (
    <PageShell title="用户端商品列表" description="这里展示管理员已审核通过的商品。">
      <Notice message={params.notice} />
      <Notice message={params.error ?? error} tone="error" />

      {products.length === 0 ? (
        <div className="rounded-lg border border-dashed border-line bg-panel p-8 text-center text-sm text-muted">
          暂无可购买商品。供应商新增商品并由管理员审核通过后会显示在这里。
        </div>
      ) : (
        <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {products.map((product) => (
            <article
              className="flex min-h-60 flex-col rounded-lg border border-line bg-panel p-5 shadow-sm"
              key={product.id}
            >
              <div className="flex-1">
                <div className="flex items-start justify-between gap-3">
                  <h2 className="text-lg font-semibold leading-7">{product.name}</h2>
                  <p className="shrink-0 text-base font-semibold text-primary">
                    {formatCurrency(product.price)}
                  </p>
                </div>
                <p className="mt-2 text-sm text-muted">库存：{product.stock}</p>
                <p className="mt-2 text-sm text-muted">
                  供应商：{product.suppliers?.name ?? "未命名供应商"}
                </p>
                <p className="mt-3 line-clamp-3 text-sm leading-6 text-muted">
                  {product.description || "暂无描述"}
                </p>
              </div>
              <Link className={`${secondaryButtonClass} mt-5 w-full`} href={`/shop/${product.id}`}>
                查看详情
              </Link>
            </article>
          ))}
        </section>
      )}
    </PageShell>
  );
}
