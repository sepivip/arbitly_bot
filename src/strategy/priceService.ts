import { PublicKey } from "@solana/web3.js";
import { fetch } from "undici";
import { JupiterQuoteResponse } from "../types";
import { SWAP_QUOTE_LITE_BASE_URL, SLIPPAGE_BPS } from "../constant/url";

/**
 * Fetches the best quote from Jupiter for a swap
 * 
 * Jupiter automatically finds the optimal route, which may be:
 * - Direct: inputMint → outputMint
 * - Multi-hop: inputMint → intermediate → outputMint (if better execution)
 * 
 * The routePlan in the response shows the actual path taken.
 * 
 * @param inputMint - The mint address of the input token
 * @param outputMint - The mint address of the output token
 * @param amountRaw - Amount in raw units (with decimals, as bigint or number)
 * @returns Jupiter quote response with the best available route
 */
export async function getDirectQuote(
  inputMint: PublicKey,
  outputMint: PublicKey,
  amountRaw: bigint | number
): Promise<JupiterQuoteResponse> {
  const amountStr = amountRaw.toString();

  // Use Lite API only (no Jupiter platform fees, no DEX fees)
  // Automatically finds the best route (direct or multi-hop)
  const quoteUrl = `${SWAP_QUOTE_LITE_BASE_URL}?inputMint=${inputMint.toBase58()}&outputMint=${outputMint.toBase58()}&amount=${amountStr}&slippageBps=${SLIPPAGE_BPS}`;
  console.log(`[Jupiter API] Requesting quote from: ${quoteUrl}`);
  const startTime = Date.now();
  const res = await fetch(quoteUrl);
  const fetchTime = Date.now() - startTime;
  
  if (!res.ok) {
    const errorText = await res.text();
    console.error(`[Jupiter API] Request failed: ${res.status} - ${errorText}`);
    console.error(`[Jupiter API] Request URL: ${quoteUrl}`);
    console.error(`[Jupiter API] Input Mint: ${inputMint.toBase58()}, Output Mint: ${outputMint.toBase58()}, Amount: ${amountStr}`);
    throw new Error(`Jupiter Lite API quote failed: ${res.status} - ${errorText}`);
  }
  
  const quote = (await res.json()) as JupiterQuoteResponse;
  console.log(`[Jupiter API] Quote received in ${fetchTime}ms - In: ${quote.inAmount}, Out: ${quote.outAmount}`);
  return quote;
}

