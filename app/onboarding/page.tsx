import { createServerClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import { Button } from "@/components/ui/button";

export default async function OnboardingPage() {
  const supabase = await createServerClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login");
  }

  const {
    data: profile,
  } = await supabase.from("profiles").select("estate_id").eq("id", user.id).single();

  if (profile?.estate_id) {
    redirect("/dashboard");
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-gray-50">
      <div className="w-full max-w-md space-y-8 rounded-md bg-white p-6 shadow">
        <h2 className="text-center text-2xl font-bold">Set Up Your Estate</h2>
        <p className="text-center text-sm">
          Join an existing estate or create your own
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
          redirect("/dashboard");
        }} className="space-y-4">
          <div>
            <label htmlFor="name" className="block text-sm font-medium">
              Your Name
            </label>
            <input
              id="name"
              name="name"
              type="text"
              required
              className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2"
              placeholder="John Doe"
            />
          </div>
          <div>
            <label htmlFor="code" className="block text-sm font-medium">
              Estate Invite Code
            </label>
            <input
              id="code"
              name="code"
              type="text"
              required
              className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2"
              placeholder="ABC123"
            />
          </div>
          <Button type="submit">Join Estate</Button>
        </form>

        <div className="relative my-4">
          <div className="absolute inset-0 flex items-center">
            <div className="w-full border-t border-gray-300" />
          </div>
          <div className="relative flex justify-center text-sm">
            <span className="bg-white px-2 text-gray-500">or</span>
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
          redirect("/dashboard");
        }}>
          <input type="hidden" name="name" value="John Doe" />
          <input type="hidden" name="landType" value="patches" />
          <Button type="submit" variant="outline" className="w-full">
            Create New Estate
          </Button>
        </form>
      </div>
    </div>
  );
}