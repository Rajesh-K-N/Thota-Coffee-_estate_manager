"use client";
import { useActionState } from "react";
import { useFormStatus } from "react-dom";
import { Button } from "@/components/ui/button";
import { signUp } from "./actions";

function SignupForm() {
  const [state, formAction] = useActionState(signUp, null);
  const { pending } = useFormStatus();

  return (
    <form action={formAction} className="space-y-4">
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
      {state?.success && <p className="text-sm font-bold text-success">{state.success}</p>}
      <Button type="submit" disabled={pending} className="w-full">
        {pending ? "Signing up..." : "Sign Up"}
      </Button>
    </form>
  );
}

export default SignupForm;