import { createServerClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import { Button } from "@/components/ui/button";
import { BackButton } from "@/components/ui/back-button";

export const instant = false;

export default async function OnboardingPage() {
  const supabase = await createServerClient();

  const { data, error: getUserError } = await supabase.auth.getUser();
  const user = data?.user;

  if (!user) {
    redirect("/login");
  }

  let profile = null;
  try {
    const { data, error } = await supabase.from("profiles").select("estate_id").eq("id", user.id).maybeSingle();
    if (error && error.code !== 'PGRST116') throw error;
    profile = data;
  } catch (e) {
    // No profile exists yet - this is the onboarding flow
  }

  if (profile?.estate_id) {
    redirect("/dashboard");
  }

  return (
    <main className="flex min-h-screen items-center justify-center px-4 py-10 bg-background">
      <section className="w-full max-w-lg rounded-[var(--radius-card)] border border-border bg-card p-6 sm:p-8">
        <BackButton />
        <p className="font-mono text-xs font-bold uppercase tracking-widest text-primary">Estate setup</p>
        <h1 className="mt-2 text-3xl font-bold">Set Up Your Estate</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Track your daily harvest and monitor block productivity
        </p>

        <form action={async (formData: FormData) => {
          "use server";
          const code = formData.get("code") as string;
          const name = formData.get("name") as string;
          const supabase = await createServerClient();
          const { error } = await supabase.rpc("join_estate", {
            p_code: code,
            p_name: name,
          });
          if (error) redirect(`/dashboard?error=${encodeURIComponent(error.message)}`);
          // Create profile linking user to their estate after joining
          const { data, error: getUserError } = await supabase.auth.getUser();
          const user = data?.user;
          if (getUserError) redirect(`/dashboard?error=${encodeURIComponent(getUserError.message)}`);
          if (user) {
            const { data: profile, error: profileError } = await supabase.from("profiles").select("estate_id").eq("id", user.id).maybeSingle();
            if (profileError) redirect(`/dashboard?error=${encodeURIComponent(profileError.message)}`);
            if (profile?.estate_id) {
              redirect("/dashboard");
            }
          }
          redirect("/onboarding");
        }} className="mt-8 space-y-5">
          <div>
            <label htmlFor="name" className="block text-sm font-bold">
              Your Name
            </label>
            <input
              id="name"
              name="name"
              type="text"
              required
              className="mt-2 block w-full rounded-[var(--radius-input)] border border-input bg-background px-4 text-foreground"
              placeholder="John Doe"
            />
          </div>
          <div>
            <label htmlFor="code" className="block text-sm font-bold">
              Estate Invite Code
            </label>
            <input
              id="code"
              name="code"
              type="text"
              required
              className="mt-2 block w-full rounded-[var(--radius-input)] border border-input bg-background px-4 text-foreground"
              placeholder="ABC123"
            />
          </div>
          <Button type="submit" className="w-full">Join Estate</Button>
        </form>

        <div className="relative my-6">
          <div className="absolute inset-0 flex items-center">
            <div className="w-full border-t border-border" />
          </div>
          <div className="relative flex justify-center text-sm">
            <span className="bg-card px-3 text-muted-foreground">or</span>
          </div>
        </div>

        <form action={async (formData: FormData) => {
          "use server";
          const name = formData.get("name") as string;
          const landType = formData.get("landType") as string;
          const acres = formData.get("acres") as string;
          const supabase = await createServerClient();
          const { error } = await supabase.rpc("create_estate", {
            p_estate: "My Estate",
            p_land: landType,
            p_name: name,
            p_acres: acres ? Number(acres) : null,
          });
          if (error) redirect(`/dashboard?error=${encodeURIComponent(error.message)}`);
          // Create profile linking user to their newly created estate
          const { data, error: getUserError } = await supabase.auth.getUser();
          if (getUserError) redirect(`/dashboard?error=${encodeURIComponent(getUserError.message)}`);
          const user = data?.user;
          if (user) {
            // Get the estate that was just created - we need its ID
            // The create_estate RPC should have set up the estate; we need to link the user
            // First check if profile exists, if not create one
            const { data: existingProfile, error: profileError } = await supabase.from("profiles").select("estate_id").eq("id", user.id).maybeSingle();
            if (profileError) redirect(`/dashboard?error=${encodeURIComponent(profileError.message)}`);
            if (!existingProfile) {
              // We need the estate_id - let's get it from the estates table
              const { data: estates } = await supabase.from("estates").select("id").eq("name", "My Estate").maybeSingle();
              if (estates?.id) {
                await supabase.from("profiles").insert({ id: user.id, estate_id: estates.id });
              }
            }
          }
          redirect("/dashboard");
        }}>
          <input type="hidden" name="name" value="John Doe" />
          <input type="hidden" name="landType" value="patches" />
          <Button type="submit" variant="outline" className="w-full">
            Create New Estate
          </Button>
        </form>
      </section>
    </main>
  );
}