"use client";

import { useActionState, useEffect, useState } from "react";
import { useFormStatus } from "react-dom";
import { Button } from "@/components/ui/button";
import { useRouter } from "next/navigation";
import { signIn } from "./actions";
import { clearSignInLoader, SIGN_IN_LOADER_KEY } from "@/components/sign-in-loader";
import Loader from "@/components/ui/loader";

function LoginForm() {
  const [state, formAction] = useActionState(signIn, null);
  const { pending } = useFormStatus();
  const router = useRouter();
  const [showLoader, setShowLoader] = useState(false);

  // Redirect client-side after successful sign in
  useEffect(() => {
    if (state?.redirectTo) {
      if (state.redirectTo !== "/dashboard") clearSignInLoader();
      router.push(state.redirectTo);
    }
    if (state?.error) {
      clearSignInLoader();
      queueMicrotask(() => setShowLoader(false));
    }
  }, [router, state]);

  return (
    <>
      {showLoader && (
        <div className="fixed inset-0 z-[100] bg-background">
          <Loader title="Signing in" subtitle="Opening your estate" />
        </div>
      )}
      <form
        action={formAction}
        onSubmit={() => {
          setShowLoader(true);
          sessionStorage.setItem(SIGN_IN_LOADER_KEY, "1");
          window.dispatchEvent(new Event("thota-sign-in-loader-change"));
        }}
        className="space-y-4"
      >
      <div>
        <label htmlFor="email" className="block text-sm font-bold">
          Email
        </label>
        <input
          id="email"
          name="email"
          type="email"
          required
          className="mt-2 block w-full rounded-[var(--radius-input)] border border-input bg-background px-4 text-foreground"
          placeholder="you@example.com"
        />
      </div>
      <div>
        <label htmlFor="password" className="block text-sm font-bold">
          Password
        </label>
        <input
          id="password"
          name="password"
          type="password"
          required
          className="mt-2 block w-full rounded-[var(--radius-input)] border border-input bg-background px-4 text-foreground"
          placeholder="••••••••"
        />
      </div>
      {state?.error && <p className="text-sm font-bold text-destructive">{state.error}</p>}
      <Button type="submit" disabled={pending} className="w-full">
        {pending ? "Signing in..." : "Sign In"}
      </Button>
      </form>
    </>
  );
}

export default LoginForm;