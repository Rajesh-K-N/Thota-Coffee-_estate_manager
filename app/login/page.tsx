import LoginForm from "./LoginForm";
import { BackButton } from "@/components/ui/back-button";

export default function LoginPage() {
  return (
    <main className="flex min-h-screen items-center justify-center px-4 py-10 bg-background">
      <section className="w-full max-w-md rounded-[var(--radius-card)] border border-border bg-card p-6 sm:p-8">
        <BackButton />
        <p className="font-mono text-xs font-bold uppercase tracking-widest text-primary">THOTA</p>
        <h1 className="mt-2 text-3xl font-bold">Sign In</h1>
        <p className="mt-2 text-sm text-muted-foreground">Access your estate&apos;s fields.</p>
        <div className="mt-8">
        <LoginForm />
        </div>
        <p className="mt-6 text-center text-sm text-muted-foreground">
          Don&apos;t have an account?{" "}
          <a href="/signup" className="inline-flex min-h-12 items-center font-bold text-primary underline-offset-4 hover:underline">
            Sign up
          </a>
        </p>
      </section>
    </main>
  );
}