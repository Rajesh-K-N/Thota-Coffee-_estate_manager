"use server";

import { createServerClient } from "@/lib/supabase/server";
import { requireEstateOwner } from "@/lib/owner";
import { redirect } from "next/navigation";

export async function signOut() {
  const supabase = await createServerClient({ allowCookieWrites: true });
  const { error } = await supabase.auth.signOut();

  if (error) {
    throw error;
  }

  redirect("/login");
}

export async function createInviteCode() {
  const { supabase, estateId } = await requireEstateOwner();
  const code = crypto.randomUUID().replaceAll("-", "").slice(0, 10).toUpperCase();
  const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString();
  const { error } = await supabase.from("invite_codes").insert({
    code,
    estate_id: estateId,
    expires_at: expiresAt,
  });
  if (error) throw error;
  redirect(`/dashboard?code=${encodeURIComponent(code)}`);
}
