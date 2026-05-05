import { redirect } from "next/navigation";
import { getServerSupabase, isSupabaseConfigured } from "@/lib/supabase";
import type { Profile, UserRole } from "@/lib/types";

const profileSelect = "id, email, role, created_at";

export function hasRole(profile: Profile, roles: UserRole[]) {
  return roles.includes(profile.role);
}

export async function getCurrentProfile(): Promise<Profile | null> {
  if (!isSupabaseConfigured()) {
    return null;
  }

  const supabase = await getServerSupabase();
  const {
    data: { user },
    error: userError,
  } = await supabase.auth.getUser();

  if (userError || !user) {
    return null;
  }

  const { data, error } = await supabase
    .from("profiles")
    .select(profileSelect)
    .eq("id", user.id)
    .single();

  if (!error && data) {
    return data as Profile;
  }

  const { data: inserted } = await supabase
    .from("profiles")
    .insert({
      id: user.id,
      email: user.email ?? "",
      role: "user",
    })
    .select(profileSelect)
    .single();

  return (inserted as Profile | null) ?? null;
}

export async function requireProfile(nextPath: string) {
  const profile = await getCurrentProfile();

  if (!profile) {
    redirect(`/login?next=${encodeURIComponent(nextPath)}`);
  }

  return profile;
}
