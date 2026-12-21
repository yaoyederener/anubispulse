// Immutable non-custodial treasury address for all Pro unlocks, API passes & direct sponsorships.
// ZERO private keys are stored anywhere in AnubisPulse; verification uses public read-only RPC only.
export const TREASURY_ADDRESS = "0xedb9c6900a11d2dd37da6b59f3604c35a39db1e6" as const;
export const ANUBIS_DAI_CONTRACT = "0x83fd06f0846d9d90b3016bf670efe2e0b11cde14" as const;
export const ANUBIS_RPCS = [
  "https://rpc.anubispace.org",
  "https://rpc4.anubispace.org",
  "https://rpc2.anubispace.org",
  "https://rpc.ailgns.dev",
] as const;

const ERC20_TRANSFER_TOPIC =
  "0xddf252ad1be2c89b69c2b068fc378daa952ba7f163c4a11628f55a4df523b3ef";

export interface ReceiptVerifyResult {
  ok: boolean;
  reason: string;
  amountDai?: number;
  txHash?: string;
}

async function rpcCall(method: string, params: unknown[]): Promise<unknown> {
  let lastErr: unknown = null;
  for (const url of ANUBIS_RPCS) {
    try {
      const r = await fetch(url, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ jsonrpc: "2.0", id: 1, method, params }),
      });
      if (!r.ok) continue;
      const j = (await r.json()) as { result?: unknown; error?: { message?: string } };
      if (j && !j.error && j.result !== undefined) return j.result;
    } catch (e) {
      lastErr = e;
    }
  }
  throw lastErr || new Error("Anubis RPC unreachable");
}

/**
 * Read-only on-chain receipt check verifying a confirmed Anubis Chain (6714) transaction
 * sent Native DAI or ERC-20 DAI directly to TREASURY_ADDRESS (0xedb9...1e6).
 */
export async function verifyTreasuryTxOnAnubis(rawHash: string): Promise<ReceiptVerifyResult> {
  const txHash = rawHash.trim();
  if (!/^0x[0-9a-fA-F]{64}$/.test(txHash)) {
    return { ok: false, reason: "Invalid transaction hash format (expected 0x + 64 hex chars)." };
  }
  try {
    const [receipt, tx] = (await Promise.all([
      rpcCall("eth_getTransactionReceipt", [txHash]),
      rpcCall("eth_getTransactionByHash", [txHash]),
    ])) as [
      { status?: string; logs?: Array<{ address?: string; topics?: string[]; data?: string }> } | null,
      { to?: string; value?: string } | null
    ];
    if (!receipt || !tx) {
      return { ok: false, reason: "Transaction not found yet on Anubis Chain (6714)." };
    }
    if (receipt.status !== "0x1") {
      return { ok: false, reason: "Transaction reverted or not confirmed." };
    }
    const targetLower = TREASURY_ADDRESS.toLowerCase();
    // 1. Native Gas DAI transfer directly to treasury
    if ((tx.to || "").toLowerCase() === targetLower && tx.value && BigInt(tx.value) > BigInt(0)) {
      const amt = Number(BigInt(tx.value)) / 1e18;
      if (amt >= 0.5) {
        return { ok: true, reason: "Verified native DAI payment to treasury.", amountDai: amt, txHash };
      }
    }
    // 2. ERC-20 Transferable DAI transfer directly to treasury
    const daiLower = ANUBIS_DAI_CONTRACT.toLowerCase();
    for (const lg of receipt.logs || []) {
      const topics = lg.topics || [];
      if (
        (lg.address || "").toLowerCase() === daiLower &&
        topics.length >= 3 &&
        (topics[0] || "").toLowerCase() === ERC20_TRANSFER_TOPIC
      ) {
        const toAddr = "0x" + topics[2].slice(-40).toLowerCase();
        if (toAddr === targetLower && lg.data) {
          const amt = Number(BigInt(lg.data)) / 1e18;
          if (amt >= 0.5) {
            return { ok: true, reason: "Verified ERC-20 DAI payment to treasury.", amountDai: amt, txHash };
          }
        }
      }
    }
    return {
      ok: false,
      reason: `Confirmed tx did not send >= 0.5 DAI to ${TREASURY_ADDRESS}.`,
    };
  } catch (e) {
    return { ok: false, reason: `RPC verification error: ${String(e)}` };
  }
}

export function exportJsonDownload(filename: string, data: unknown): void {
  const blob = new Blob([JSON.stringify(data, null, 2)], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}
