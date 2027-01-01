import SignupForm from "./SignupForm";
import { BackButton } from "@/components/ui/back-button";

export default function SignUpPage() {
  return (
    <main className="flex min-h-screen items-center justify-center px-4 py-10 bg-background">
      <section className="w-full max-w-md rounded-[var(--radius-card)] border border-border bg-card p-6 sm:p-8">
        <BackButton />
        <p className="font-mono text-xs font-bold uppercase tracking-widest text-primary">THOTA</p>
        <h1 className="mt-2 text-3xl font-bold">Create Account</h1>
        <p className="mt-2 text-sm text-muted-foreground">Begin your journey from seed to cup.</p>
        <div className="mt-8">
        <SignupForm />
        </div>
        <p className="mt-6 text-center text-sm text-muted-foreground">
          Already have an account?{" "}
          <a href="/login" className="inline-flex min-h-12 items-center font-bold text-primary underline-offset-4 hover:underline">
            Sign in
          </a>
        </p>
      </section>
    </main>
  );
}