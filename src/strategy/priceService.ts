import { PublicKey } from "@solana/web3.js";
import { fetch } from "undici";
import { JupiterQuoteResponse } from "../types";
import { SWAP_QUOTE_LITE_BASE_URL, SWAP_QUOTE_BASE_URL, SLIPPAGE_BPS } from "../constant/url";

/**
 * Fetches the best quote from Jupiter for a swap
 * 
 * Jupiter automatically finds the optimal route, which may be:
 * - Direct: inputMint → outputMint
 * - Multi-hop: inputMint → intermediate → outputMint (if better execution)
 * 
 * For Token-2022 tokens, falls back to regular API if Lite API fails.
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

  // Try Lite API first (no Jupiter platform fees, no DEX fees)
  // Automatically finds the best route (direct or multi-hop)
  let quoteUrl = `${SWAP_QUOTE_LITE_BASE_URL}?inputMint=${inputMint.toBase58()}&outputMint=${outputMint.toBase58()}&amount=${amountStr}&slippageBps=${SLIPPAGE_BPS}`;
  console.log(`[Jupiter API] Requesting quote from Lite API: ${quoteUrl}`);
  const startTime = Date.now();
  let res = await fetch(quoteUrl);
  const fetchTime = Date.now() - startTime;
  
  // If Lite API fails, try regular API (better Token-2022 support)
  if (!res.ok) {
    const errorText = await res.text();
    console.warn(`[Jupiter API] Lite API failed (${res.status}): ${errorText}`);
    console.log(`[Jupiter API] Falling back to regular API for better Token-2022 support...`);
    
    // Fallback to regular API
    quoteUrl = `${SWAP_QUOTE_BASE_URL}?inputMint=${inputMint.toBase58()}&outputMint=${outputMint.toBase58()}&amount=${amountStr}&slippageBps=${SLIPPAGE_BPS}`;
    console.log(`[Jupiter API] Requesting quote from regular API: ${quoteUrl}`);
    const fallbackStartTime = Date.now();
    res = await fetch(quoteUrl);
    const fallbackTime = Date.now() - fallbackStartTime;
    
    if (!res.ok) {
      const fallbackErrorText = await res.text();
      console.error(`[Jupiter API] Regular API also failed: ${res.status} - ${fallbackErrorText}`);
      console.error(`[Jupiter API] Request URL: ${quoteUrl}`);
      console.error(`[Jupiter API] Input Mint: ${inputMint.toBase58()}, Output Mint: ${outputMint.toBase58()}, Amount: ${amountStr}`);
      throw new Error(`Jupiter API quote failed (both Lite and Regular): ${res.status} - ${fallbackErrorText}`);
    }
    
    const quote = (await res.json()) as JupiterQuoteResponse;
    console.log(`[Jupiter API] Quote received from regular API in ${fallbackTime}ms - In: ${quote.inAmount}, Out: ${quote.outAmount}`);
    return quote;
  }
  
  const quote = (await res.json()) as JupiterQuoteResponse;
  console.log(`[Jupiter API] Quote received from Lite API in ${fetchTime}ms - In: ${quote.inAmount}, Out: ${quote.outAmount}`);
  return quote;
}

