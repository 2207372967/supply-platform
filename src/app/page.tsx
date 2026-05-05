import Link from "next/link";
import { PageShell } from "@/components/ui";

const entries = [
  {
    title: "用户端",
    description: "浏览已审核商品，查看详情并提交订单。",
    href: "/shop",
  },
  {
    title: "供应商端",
    description: "维护商品资料，提交审核，查看收到的订单。",
    href: "/supplier",
  },
  {
    title: "管理员后台",
    description: "审核商品上下架，管理全部订单状态。",
    href: "/admin",
  },
];

export default function HomePage() {
  return (
    <PageShell
      title="供货平台 MVP"
      description="一个用于验证“用户下单 + 供应商管理商品 + 管理员审核”流程的小型供货平台。"
    >
      <section className="grid gap-4 md:grid-cols-3">
        {entries.map((entry) => (
          <Link
            className="rounded-lg border border-line bg-panel p-5 shadow-sm transition hover:border-primary hover:shadow-md"
            href={entry.href}
            key={entry.href}
          >
            <h2 className="text-lg font-semibold">{entry.title}</h2>
            <p className="mt-3 text-sm leading-6 text-muted">{entry.description}</p>
            <span className="mt-5 inline-flex text-sm font-semibold text-primary">
              进入
            </span>
          </Link>
        ))}
      </section>
    </PageShell>
  );
}
