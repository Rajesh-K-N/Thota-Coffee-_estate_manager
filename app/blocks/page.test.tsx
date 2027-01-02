import { describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import { BlocksPage } from "./page";

vi.mock("@supabase/ssr", () => ({
  createBrowserClient: () => ({
    from: () => ({
      select: () => ({
        eq: () => ({
          order: () => Promise.resolve({ data: [], error: null }),
        }),
      }),
    }),
  }),
}));

vi.mock("next/navigation", () => ({
  useRouter: () => ({ back: vi.fn(), push: vi.fn() }),
  usePathname: () => "/blocks",
}));

describe("BlocksPage", () => {
  it("renders the blocks page header", () => {
    render(<BlocksPage estateId="test-estate-1" initialBlocks={[]} />);
    expect(screen.getByText("My Estate Blocks")).not.toBeNull();
  });

  it("renders the add block button", () => {
    render(<BlocksPage estateId="test-estate-1" initialBlocks={[]} />);
    expect(screen.getByRole("button", { name: /add block/i })).not.toBeNull();
  });
});
