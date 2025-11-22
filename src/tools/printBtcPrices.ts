import { TOKENS } from "../constant/address";
import { getDirectQuote } from "../strategy/priceService";

/**
 * Test script to print BTC wrapper quote ratio
 * Jupiter automatically finds the best route (direct or multi-hop)
 * Run with: npm run print-btc-prices
 */
async function main() {
  try {
    // Use 0.01 BTC (with 8 decimals) - smaller amount for testing
    const amountBtc = parseFloat(process.env.QUOTE_AMOUNT || "0.01");
    const amountRaw = BigInt(Math.round(amountBtc * 10 ** TOKENS.CBBTC.decimals));

    console.log(`📊 Fetching best quote: cbBTC → WBTC (${amountBtc} BTC)...`);
    console.log("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━");

    const quote = await getDirectQuote(
      TOKENS.CBBTC.mint,
      TOKENS.WBTC.mint,
      amountRaw
    );

    const inAmount = Number(quote.inAmount) / 10 ** TOKENS.CBBTC.decimals;
    const outAmount = Number(quote.outAmount) / 10 ** TOKENS.WBTC.decimals;
    const ratio = outAmount / inAmount;

    // Show the route Jupiter found
    const route = quote.routePlan.map((step: any) => step.swapInfo?.label || "?").join(" → ");
    console.log(`\nRoute: ${route || "Direct"}`);
    console.log(`Quote: ${inAmount} ${TOKENS.CBBTC.symbol} → ${outAmount} ${TOKENS.WBTC.symbol}`);
    console.log(`Ratio (WBTC/cbBTC): ${ratio.toFixed(6)}`);
    
    // If ratio > 1, cbBTC is cheaper (you get more WBTC)
    // If ratio < 1, cbBTC is more expensive (you get less WBTC)
    const spread = ((1 - ratio) * 100).toFixed(4);
    console.log(`Spread: ${spread}%`);

    if (ratio > 1.001) {
      console.log("💡 cbBTC is trading at a discount (cheaper)");
    } else if (ratio < 0.999) {
      console.log("💡 cbBTC is trading at a premium (more expensive)");
    } else {
      console.log("💡 Prices are roughly aligned");
    }

    console.log("\n━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━");
  } catch (error: any) {
    console.error("❌ Error fetching quote:", error.message || error);
    process.exit(1);
  }
}

main().catch(console.error);

