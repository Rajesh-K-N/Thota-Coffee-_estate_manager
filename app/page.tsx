import { Button } from "@/components/ui/button";

export default function Home() {
  return (
    <div className="flex flex-col flex-1 items-center justify-center bg-zinc-50 font-sans dark:bg-black">
      <main className="flex flex-1 w-full max-w-3xl flex-col items-center justify-between py-32 px-16 bg-white dark:bg-black sm:items-start">
        <div className="flex flex-col items-center gap-6 text-center sm:items-start sm:text-left">
          <h1 className="text-4xl font-bold text-black dark:text-zinc-50">
            THOTA Coffee Estate Manager
          </h1>
          <p className="max-w-md text-lg text-zinc-600 dark:text-zinc-400">
            Your complete solution for managing coffee estates, tracking production,
            and optimizing operations.
          </p>
          <Button>Learn More</Button>
        </div>
      </main>
    </div>
  );
}
