import { Button } from "@/components/ui/button";
import Link from "next/link";

export default function Home() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center px-4 py-10 bg-background">
      <section className="w-full max-w-xl text-center">
        <h1 className="font-display text-4xl font-bold leading-tight tracking-tight sm:text-5xl mb-4">
          THOTA Coffee Estate
        </h1>
        <p className="mt-2 text-lg leading-relaxed text-muted-foreground mb-8 max-w-2xl mx-auto">
          Track your estate's daily harvest, monitor block productivity, and manage your coffee production from seed to cup.
        </p>
        <div className="mt-8 flex w-full flex-col gap-3 sm:flex-row sm:justify-center">
          <Link href="/login" className="w-full sm:w-auto">
            <Button className="w-full">Sign In</Button>
          </Link>
          <Link href="/signup" className="w-full sm:w-auto">
            <Button variant="outline" className="w-full">Sign Up</Button>
          </Link>
        </div>
      </section>
    </main>
  );
}
