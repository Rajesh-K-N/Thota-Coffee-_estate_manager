"use server";

import { createServerClient } from "@/lib/supabase/server";

export async function signIn(prevState: unknown, formData: FormData) {
  const email = formData.get("email") as string;
  const password = formData.get("password") as string;

  if (!email || !password) {
    return { error: "Email and password are required" };
  }

  const supabase = await createServerClient();
  const { error } = await supabase.auth.signInWithPassword({
    email,
    password,
  });

  if (error) {
    return { error: error.message };
  }

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { error: "User not found" };
  }

  const { data: profile, error: profileError } = await supabase
    .from("profiles")
    .select("estate_id, role")
    .eq("id", user.id)
    .maybeSingle();

  if (profileError && profileError.code !== "PGRST116") {
    return { error: profileError.message };
  }

  return {
    success: true,
    redirectTo: profile?.estate_id
      ? profile.role === "supervisor"
        ? "/daily-entry"
        : "/dashboard"
      : "/onboarding",
  };
}
