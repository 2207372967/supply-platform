import Link from "next/link";
import { PageShell, secondaryButtonClass } from "@/components/ui";

export default function NotFound() {
  return (
    <PageShell
      title="没有找到页面"
      description="请求的内容不存在，或已经被移除。"
      actions={
        <Link className={secondaryButtonClass} href="/">
          回到首页
        </Link>
      }
    >
      <div className="rounded-lg border border-line bg-panel p-6 text-sm text-muted">
        请从首页重新选择入口。
      </div>
    </PageShell>
  );
}
