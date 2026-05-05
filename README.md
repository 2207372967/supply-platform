# Supply Platform MVP

Next.js + TypeScript + Tailwind CSS + Supabase 供货平台基础版本。

## Local Commands

```bash
npm.cmd install
npm.cmd run build
npm.cmd run dev
```

## Supabase Setup

1. 在 Supabase 创建项目。
2. 打开 SQL Editor。
3. 粘贴并执行 `supabase/schema.sql`。
4. 复制 `.env.local.example` 为 `.env.local`，填入 Supabase Project URL 和 anon key。

开发阶段暂未开启复杂 RLS，便于先跑通用户下单、供应商商品管理和管理员审核流程。
