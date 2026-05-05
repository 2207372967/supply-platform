import Link from "next/link";
import { loginAction, registerAction } from "@/app/actions";
import { SubmitButton } from "@/components/SubmitButton";
import {
  Notice,
  PageShell,
  inputClass,
  primaryButtonClass,
  secondaryButtonClass,
} from "@/components/ui";
import { getCurrentProfile } from "@/lib/auth";

export const dynamic = "force-dynamic";

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string; notice?: string; error?: string }>;
}) {
  const params = await searchParams;
  const profile = await getCurrentProfile();
  const nextPath =
    params.next && params.next.startsWith("/") && !params.next.startsWith("//")
      ? params.next
      : "/shop";

  return (
    <PageShell
      title="登录 / 注册"
      description="使用 Supabase Auth 邮箱密码登录。新注册账号默认角色为 user。"
      actions={
        profile ? (
          <Link className={secondaryButtonClass} href={nextPath}>
            返回业务页面
          </Link>
        ) : null
      }
    >
      <Notice message={params.notice} />
      <Notice message={params.error} tone="error" />

      <section className="grid gap-5 md:grid-cols-2">
        <form action={loginAction} className="rounded-lg border border-line bg-panel p-5">
          <h2 className="text-lg font-semibold">登录</h2>
          <input name="next" type="hidden" value={nextPath} />
          <label className="mt-5 block text-sm font-medium">
            邮箱
            <input className={`${inputClass} mt-2`} name="email" required type="email" />
          </label>
          <label className="mt-4 block text-sm font-medium">
            密码
            <input
              className={`${inputClass} mt-2`}
              minLength={6}
              name="password"
              required
              type="password"
            />
          </label>
          <SubmitButton className={`${primaryButtonClass} mt-5 w-full`} pendingText="登录中...">
            登录
          </SubmitButton>
        </form>

        <form action={registerAction} className="rounded-lg border border-line bg-panel p-5">
          <h2 className="text-lg font-semibold">注册</h2>
          <input name="next" type="hidden" value={nextPath} />
          <label className="mt-5 block text-sm font-medium">
            邮箱
            <input className={`${inputClass} mt-2`} name="email" required type="email" />
          </label>
          <label className="mt-4 block text-sm font-medium">
            密码
            <input
              className={`${inputClass} mt-2`}
              minLength={6}
              name="password"
              required
              type="password"
            />
          </label>
          <SubmitButton
            className={`${secondaryButtonClass} mt-5 w-full`}
            pendingText="注册中..."
          >
            注册为普通用户
          </SubmitButton>
        </form>
      </section>
    </PageShell>
  );
}
