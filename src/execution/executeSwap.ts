import { PublicKey, TransactionMessage, VersionedTransaction, AddressLookupTableAccount, TransactionInstruction } from "@solana/web3.js";
import { createAssociatedTokenAccountIdempotentInstruction, getAssociatedTokenAddressSync } from "@solana/spl-token";
import { request, fetch } from "undici";
import { getConnection, getPayer } from "../config/program";
import { JupiterQuoteResponse } from "../types";
import { confirmTransaction } from "../module/confirm";
import { SWAP_QUOTE_BASE_URL } from "../constant/url";

/**
 * Executes a single-leg swap using Jupiter
 * @param inputMint - Input token mint
 * @param outputMint - Output token mint
 * @param amountIn - Amount in raw units (with decimals)
 * @param slippageBps - Slippage in basis points (e.g., 50 = 0.5%)
 * @returns Transaction signature
 */
export async function executeSwap({
  inputMint,
  outputMint,
  amountIn,
  slippageBps = 50,
  quote, // Accept quote as parameter (already fetched in main loop)
}: {
  inputMint: PublicKey;
  outputMint: PublicKey;
  amountIn: bigint;
  slippageBps?: number;
  quote: JupiterQuoteResponse; // Use the quote we already have
}): Promise<string> {
  const connection = await getConnection();
  const payer = await getPayer();
  // Use the quote passed in (from Lite API or wherever it came from)
  // Fetch swap transaction from Jupiter Lite API
  const swapResponse = await fetchSwapInstructions(quote, payer.publicKey.toBase58());

  // Jupiter Lite API swap response contains:
  // - swapTransaction: base64 encoded transaction (ready to use)
  // - lastValidBlockHeight: block height for transaction validity
  // - prioritizationFeeLamports: recommended priority fee
  // - computeUnitLimit: compute units needed

  if (!swapResponse.swapTransaction) {
    throw new Error("swapTransaction not available in Jupiter Lite API response");
  }

  // Deserialize the base64-encoded transaction
  const swapTxBuf = Buffer.from(swapResponse.swapTransaction, "base64");
  const swapTx = VersionedTransaction.deserialize(swapTxBuf);
  
  // Sign with our payer
  swapTx.sign([payer]);

  // Send transaction
  const signature = await connection.sendTransaction(swapTx, {
    skipPreflight: false,
    maxRetries: 3,
  });

  // Confirm transaction
  await confirmTransaction(connection, signature);

  return signature;
}

/**
 * Fetches swap instructions from Jupiter API
 * Uses Lite API swap endpoint (no API key required)
 */
async function fetchSwapInstructions(
  quote: JupiterQuoteResponse,
  userPublicKey: string
): Promise<any> {
  // Use Lite API swap endpoint (no API key required, matches Lite API quote format)
  const body = JSON.stringify({
    quoteResponse: quote,
    userPublicKey,
  });

  const headers = {
    "Content-Type": "application/json",
  };

  // Use Lite API swap endpoint (no authentication required)
  const res = await request("https://lite-api.jup.ag/swap/v1/swap", {
    method: "POST",
    headers,
    body,
  });

  if (!res.statusCode || res.statusCode !== 200) {
    const errorText = await res.body.text();
    throw new Error(`Jupiter Lite API swap failed: ${res.statusCode} - ${errorText}`);
  }

  const data = await res.body.json();
  return data;
}

