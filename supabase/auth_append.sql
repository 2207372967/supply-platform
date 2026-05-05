do $$
begin
  create type user_role as enum ('user', 'supplier', 'admin');
exception
  when duplicate_object then null;
end $$;

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text not null,
  role user_role not null default 'user',
  created_at timestamptz not null default now()
);

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, email, role)
  values (new.id, coalesce(new.email, ''), 'user')
  on conflict (id) do update
    set email = excluded.email;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
after insert on auth.users
for each row execute function public.handle_new_user();

insert into public.profiles (id, email, role, created_at)
select id, coalesce(email, ''), 'user', created_at
from auth.users
on conflict (id) do nothing;

alter table public.suppliers
add column if not exists profile_id uuid references public.profiles(id) on delete set null;

alter table public.orders
add column if not exists user_id uuid references public.profiles(id) on delete set null;

create index if not exists idx_profiles_role on public.profiles(role);
create index if not exists idx_suppliers_profile_id on public.suppliers(profile_id);
create index if not exists idx_orders_user_id on public.orders(user_id);

grant usage on schema public to anon, authenticated;
grant select, insert, update on public.profiles to anon, authenticated;
grant select, insert, update, delete on public.suppliers to anon, authenticated;
grant select, insert, update, delete on public.products to anon, authenticated;
grant select, insert, update, delete on public.orders to anon, authenticated;
grant select, insert, update, delete on public.order_items to anon, authenticated;
grant select, insert on public.admin_logs to anon, authenticated;
