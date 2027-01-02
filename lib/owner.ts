import { createServerClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";

async function requireEstateIdentity() {
  const supabase = await createServerClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) redirect("/login");

  const { data: profile, error } = await supabase
    .from("profiles")
    .select("estate_id, role")
    .eq("id", user.id)
    .maybeSingle();

  if (error || !profile?.estate_id || !["owner", "supervisor"].includes(profile.role)) {
    redirect("/dashboard");
  }

  return {
    supabase,
    user,
    estateId: profile.estate_id,
    role: profile.role as "owner" | "supervisor",
  };
}

export async function requireEstateMember() {
  return requireEstateIdentity();
}

export async function requireEstateOwner() {
  const member = await requireEstateIdentity();
  if (member.role !== "owner") redirect("/dashboard");
  return member;
}
