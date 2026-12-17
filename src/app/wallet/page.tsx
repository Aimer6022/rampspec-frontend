"use client";
import { useState } from "react";
import { AppShell } from "@/components/app-shell";
import { Button } from "@/components/ui/button";
import {
  evaluateWalletAction,
  validatePublicationRequest,
  type WalletNetwork,
} from "@/lib/wallet/policy";

export default function WalletPage() {
  const [state, setState] = useState<"disconnected" | "connected">("disconnected");
  const [selectedNetwork, setSelectedNetwork] = useState<WalletNetwork>("testnet");
  const [walletNetwork, setWalletNetwork] = useState<WalletNetwork>("testnet");
  const [notice, setNotice] = useState<string | null>(null);

  const gate = evaluateWalletAction({
    connected: state === "connected",
    connectedNetwork: walletNetwork,
    selectedNetwork,
  });
  const check = validatePublicationRequest(
    walletNetwork,
    selectedNetwork,
    "C" + "A".repeat(55),
    "report:REP-2041",
  );

  function publish() {
    // Defense in depth: re-check at action time, not only when rendering.
    const current = evaluateWalletAction({
      connected: state === "connected",
      connectedNetwork: walletNetwork,
      selectedNetwork,
    });
    if (!current.allowed) {
      setNotice(current.message);
      return;
    }
    setNotice("Payload ready for signing on the selected network.");
  }

  return (
    <AppShell
      title="Wallet ownership"
      description="Connect a browser wallet only for an explicitly approved publication action."
    >
      <section className="max-w-xl rounded-lg border border-line bg-surface p-6 shadow-panel">
        <p className="text-sm text-muted">Runner identities and secret keys never enter the browser.</p>
        <div className="mt-5 grid gap-4 rounded-md bg-canvas p-4 text-sm">
          <label className="grid gap-1">
            <span className="font-medium">Selected network</span>
            <select
              value={selectedNetwork}
              onChange={(event) => {
                setSelectedNetwork(event.target.value as WalletNetwork);
                setNotice(null);
              }}
              className="rounded border border-line bg-surface px-2 py-1"
            >
              <option value="testnet">Testnet</option>
              <option value="mainnet">Mainnet</option>
            </select>
          </label>
          <label className="grid gap-1">
            <span className="font-medium">Wallet network</span>
            <select
              value={walletNetwork}
              onChange={(event) => {
                setWalletNetwork(event.target.value as WalletNetwork);
                setNotice(null);
              }}
              className="rounded border border-line bg-surface px-2 py-1"
            >
              <option value="testnet">Testnet</option>
              <option value="mainnet">Mainnet</option>
            </select>
          </label>
          <p>
            Operation: <strong>Publish report commitment</strong>
          </p>
        </div>
        <div className="mt-5 flex flex-wrap gap-2">
          <Button onClick={() => setState("connected")}>
            {state === "connected" ? "Wallet connected" : "Connect wallet"}
          </Button>
          <Button
            variant="secondary"
            onClick={publish}
            disabled={!gate.allowed}
            aria-describedby={!gate.allowed ? "wallet-action-blocked" : undefined}
          >
            Publish report commitment
          </Button>
        </div>
        {state === "connected" && gate.allowed && (
          <p className="mt-4 text-sm text-emerald-700">
            Address ownership verified. Review the payload before signing.
          </p>
        )}
        {!gate.allowed && state === "connected" && (
          <p id="wallet-action-blocked" role="alert" className="mt-4 text-sm text-red-700">
            {gate.message}
          </p>
        )}
        {notice && (
          <p role="status" aria-live="polite" className="mt-4 text-sm text-muted">
            {notice}
          </p>
        )}
        {check.errors.filter((error) => gate.allowed || error !== gate.message).length > 0 && (
          <ul className="mt-4 text-sm text-red-700">
            {check.errors
              .filter((error) => gate.allowed || error !== gate.message)
              .map((error) => (
              <li key={error}>{error}</li>
            ))}
          </ul>
        )}
      </section>
    </AppShell>
  );
}
