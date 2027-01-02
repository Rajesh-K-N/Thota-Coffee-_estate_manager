import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { AssistantClient } from "./assistant-client";

describe("AssistantClient", () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("shows Thinking until streamed text arrives and disables Send", async () => {
    let releaseStream!: () => void;
    const stream = new ReadableStream({
      start(controller) {
        releaseStream = () => {
          controller.enqueue(new TextEncoder().encode('data: {"text":"Expense total: "}\n\n'));
          controller.enqueue(new TextEncoder().encode('data: {"text":"0"}\n\n'));
          controller.enqueue(new TextEncoder().encode("data: [DONE]\n\n"));
          controller.close();
        };
      },
    });
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(new Response(stream, {
      status: 200,
      headers: { "Content-Type": "text/event-stream" },
    })));

    render(<AssistantClient />);
    fireEvent.change(screen.getByLabelText("Question"), { target: { value: "Expense total?" } });
    fireEvent.click(screen.getByRole("button", { name: "Send" }));

    expect((screen.getByRole("button", { name: "Thinking…" }) as HTMLButtonElement).disabled).toBe(true);
    expect(screen.getAllByText("Thinking…")).toHaveLength(2);
    releaseStream();

    await waitFor(() => expect(screen.getByText("Expense total: 0").textContent).toBe("Expense total: 0"));
  });

  it("shows a clear error when the stream fails", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(new Response('data: {"error":"Stream failed"}\n\n', {
      status: 200,
      headers: { "Content-Type": "text/event-stream" },
    })));

    render(<AssistantClient />);
    fireEvent.change(screen.getByLabelText("Question"), { target: { value: "Expense total?" } });
    fireEvent.click(screen.getByRole("button", { name: "Send" }));

    await waitFor(() => expect(screen.getByRole("alert").textContent).toContain("Stream failed"));
  });

  it("renders Markdown without creating raw HTML", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(new Response('data: {"text":"**Total:** 0\\n\\n<script>alert(1)</script>"}\n\n', {
      status: 200,
      headers: { "Content-Type": "text/event-stream" },
    })));

    render(<AssistantClient />);
    fireEvent.change(screen.getByLabelText("Question"), { target: { value: "Expense total?" } });
    fireEvent.click(screen.getByRole("button", { name: "Send" }));

    await waitFor(() => expect(screen.getByText("Total:").tagName).toBe("STRONG"));
    expect(document.querySelector("script")).toBeNull();
  });
});
