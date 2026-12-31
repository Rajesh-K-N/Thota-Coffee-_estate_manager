import { createServerClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import { Button } from "@/components/ui/button";

export const instant = false;

export default async function DashboardPage({
  searchParams,
}: {
  searchParams: Promise<{ code?: string; error?: string }>;
}) {
  await connection();

  const supabase = await createServerClient();
  const params = await searchParams;

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login");
  }

  let profile = null;
  try {
    const { data, error } = await supabase.from("profiles").select("*, estates(*)").eq("id", user.id).maybeSingle();
    if (error && error.code !== 'PGRST116') throw error;
    profile = data;
  } catch (e) {
    // No profile exists yet - redirect to onboarding
  }

  if (!profile) {
    redirect("/onboarding");
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-gray-50">
      <div className="w-full max-w-2xl rounded-md bg-white p-6 shadow">
        <h2 className="text-center text-2xl font-bold">Dashboard</h2>
        <p className="text-center text-sm">
          Estate: {profile.estates?.name || "Loading..."}
        </p>

        {params.error && (
          <div className="mt-4 rounded-md bg-red-50 p-4">
            <p className="text-sm text-red-700">{params.error}</p>
          </div>
        )}

        {params.code && (
          <div className="mt-4 rounded-md bg-blue-50 p-4">
            <p className="text-sm text-blue-700">
              Your invite code: <strong className="font-mono">{params.code}</strong>
            </p>
          </div>
        )}

        <form action={async () => {
          "use server";
          const supabase = await createServerClient();
          const { data: inviteCode, error } = await supabase.rpc("create_invite");
          if (error) {
            redirect(`/dashboard?error=${encodeURIComponent(error.message)}`);
          }
          redirect(`/dashboard?invite_created=1&code=${encodeURIComponent(inviteCode)}`);
        }}>
          <Button type="submit" className="mt-6 w-full">
            Create Invite Code
          </Button>
        </form>

        <form action={async () => {
          "use server";
          const supabase = await createServerClient();
          await supabase.auth.signOut();
          redirect("/login");
        }}>
          <Button type="submit" variant="outline" className="mt-4 w-full">
            Logout
          </Button>
        </form>
      </div>
    </div>
  );
}