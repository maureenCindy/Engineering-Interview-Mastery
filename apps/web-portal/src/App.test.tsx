import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, expect, test, vi } from "vitest";
import { App } from "./App";

afterEach(() => vi.unstubAllGlobals());
test("displays local capability limits and permits real status navigation", async () => {
  vi.stubGlobal("fetch", vi.fn().mockResolvedValue(new Response(JSON.stringify({
    status: "available", environment: "development", curriculum: "not-loaded", payments: "disabled", authentication: "not-configured"
  }), { headers: { "Content-Type": "application/json" } })));
  render(<App />);
  await screen.findByText(/No active content release is available/);
  await userEvent.click(within(screen.getByRole("navigation")).getByRole("button", { name: "System status" }));
  expect(await screen.findByText("Connected")).toBeInTheDocument();
  expect(screen.getByText("Disabled")).toBeInTheDocument();
});
test("failed backend connection has accessible recovery", async () => {
  vi.stubGlobal("fetch", vi.fn().mockRejectedValue(new Error("Offline")));
  render(<App />);
  expect(await screen.findByText("Offline")).toBeInTheDocument();
  expect(screen.getByRole("button", { name: "Retry" })).toBeInTheDocument();
});
