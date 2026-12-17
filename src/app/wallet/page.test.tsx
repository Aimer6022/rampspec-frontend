// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import WalletPage from "./page";

afterEach(cleanup);

describe("WalletPage network mismatch", () => {
  it("blocks publishing while disconnected", () => {
    render(<WalletPage />);
    expect(
      (screen.getByRole("button", { name: "Publish report commitment" }) as HTMLButtonElement)
        .disabled,
    ).toBe(true);
  });

  it("announces the mismatch, disables publishing, and unblocks when networks match", () => {
    render(<WalletPage />);
    fireEvent.click(screen.getByRole("button", { name: "Connect wallet" }));
    const publish = screen.getByRole("button", {
      name: "Publish report commitment",
    }) as HTMLButtonElement;
    expect(publish.disabled).toBe(false);

    fireEvent.change(screen.getByLabelText("Wallet network"), { target: { value: "mainnet" } });
    expect(publish.disabled).toBe(true);
    const alert = screen.getByRole("alert");
    expect(alert.textContent).toContain("does not match the selected deployment");
    expect(publish.getAttribute("aria-describedby")).toBe(alert.id);

    fireEvent.change(screen.getByLabelText("Selected network"), { target: { value: "mainnet" } });
    expect(publish.disabled).toBe(false);
    expect(screen.queryByRole("alert")).toBeNull();
    fireEvent.click(publish);
    expect(screen.getByRole("status").textContent).toContain("ready for signing");
  });
});
