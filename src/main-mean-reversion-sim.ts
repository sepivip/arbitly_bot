import { TOKENS } from "./constant/address";
import { getDirectQuote } from "./strategy/priceService";
import { decideAction } from "./strategy/meanReversion";
import { Holding } from "./strategy/types";
import { sleep } from "./utils";
import { loadMeanReversionConfig } from "./config/meanReversion";

/**
 * Paper-trading simulation for mean reversion bot
 * Runs the strategy logic without executing real swaps
 * Run with: npm run sim
 */
async function main() {
  console.log("📊 Starting mean reversion bot simulation...");
  console.log("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━");

  // Load configuration
  let config: ReturnType<typeof loadMeanReversionConfig>;
  try {
    config = loadMeanReversionConfig();
  } catch (error: any) {
    console.error("❌ Failed to load configuration:", error.message);
    process.exit(1);
  }

  // Virtual portfolio
  let holding: Holding = "CBBTC";
  let amount = 0.1; // 0.1 BTC mock

  console.log(`Initial holding: ${holding}`);
  console.log(`Initial amount: ${amount} BTC`);
  console.log(`Poll interval: ${config.pollIntervalMs}ms`);
  console.log(`Config: upperThreshold=${config.upperThreshold}, lowerThreshold=${config.lowerThreshold}, neutralBand=${config.neutralBand}`);
  console.log("\n━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n");

  let iteration = 0;

  while (true) {
    try {
      iteration++;
      const amountRaw = BigInt(Math.round(amount * 10 ** TOKENS.CBBTC.decimals)); // Convert to raw amount

      // Get quote: cbBTC -> WBTC
      const quote = await getDirectQuote(
        TOKENS.CBBTC.mint,
        TOKENS.WBTC.mint,
        amountRaw
      );

      const inAmount = Number(quote.inAmount) / 10 ** TOKENS.CBBTC.decimals;
      const outAmount = Number(quote.outAmount) / 10 ** TOKENS.WBTC.decimals;
      const ratio = outAmount / inAmount; // WBTC/cbBTC

      // Decide action
      const holdingToken1 = holding === "CBBTC"; // true if holding CBBTC (token1), false if holding WBTC (token2)
      const action = decideAction(ratio, holdingToken1, config);

      const timestamp = new Date().toISOString();
      console.log(`[${timestamp}] Iteration #${iteration}`);
      console.log(`  Quote: ${inAmount.toFixed(8)} cbBTC → ${outAmount.toFixed(8)} WBTC`);
      console.log(`  Ratio: ${ratio.toFixed(6)} (WBTC/cbBTC)`);
      console.log(`  Holding: ${holding}, Amount: ${amount.toFixed(8)} BTC`);
      console.log(`  Action: ${action.type}`);

      // Simulate swap
      if (action.type === "SWAP") {
        if (holding === "CBBTC") {
          // Swap cbBTC -> WBTC
          const newAmount = amount * ratio; // Approximate extra BTC from better rate
          const gain = newAmount - amount;
          amount = newAmount;
          holding = "WBTC";
          console.log(`  ✅ Swapped to WBTC. New amount: ${amount.toFixed(8)} BTC (+${gain.toFixed(8)} BTC)`);
        } else {
          // Need reverse quote: WBTC -> cbBTC
          const reverseQuote = await getDirectQuote(
            TOKENS.WBTC.mint,
            TOKENS.CBBTC.mint,
            BigInt(Math.round(amount * 10 ** TOKENS.WBTC.decimals))
          );
          const reverseInAmount = Number(reverseQuote.inAmount) / 10 ** TOKENS.WBTC.decimals;
          const reverseOutAmount = Number(reverseQuote.outAmount) / 10 ** TOKENS.CBBTC.decimals;
          const reverseRatio = reverseOutAmount / reverseInAmount; // cbBTC/WBTC

          const newAmount = amount * reverseRatio;
          const gain = newAmount - amount;
          amount = newAmount;
          holding = "CBBTC";
          console.log(`  ✅ Swapped to cbBTC. New amount: ${amount.toFixed(8)} BTC (+${gain.toFixed(8)} BTC)`);
        }
      } else {
        console.log(`  ⏸️  Holding position`);
      }

      console.log(""); // Empty line for readability

      await sleep(config.pollIntervalMs);
    } catch (error: any) {
      console.error(`❌ Error in iteration #${iteration}:`, error.message || error);
      console.log(`Retrying in ${config.pollIntervalMs}ms...\n`);
      await sleep(config.pollIntervalMs);
    }
  }
}

main().catch((error) => {
  console.error("❌ Fatal error:", error);
  process.exit(1);
});

