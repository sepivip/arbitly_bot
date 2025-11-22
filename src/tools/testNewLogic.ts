import { decideAction } from "../strategy/meanReversion";
import { loadMeanReversionConfig } from "../config/meanReversion";
import { Holding } from "../strategy/types";

/**
 * Test script to demonstrate the new bot logic:
 * - Quote for MAX balance of current token
 * - Swap 100% when opportunity comes
 * - Reverse direction after swap
 */
async function main() {
  console.log("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━");
  console.log("🧪 TESTING NEW BOT LOGIC");
  console.log("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n");

  const config = loadMeanReversionConfig();

  // Simulate starting with cbBTC
  let holding: Holding = "CBBTC";
  let cbBalance = 0.5; // Start with 0.5 cbBTC
  let wbBalance = 0.0;

  console.log("Starting simulation with 0.5 cbBTC\n");

  // Simulate 5 iterations
  for (let iteration = 1; iteration <= 5; iteration++) {
    console.log(`━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━`);
    console.log(`Iteration #${iteration}`);
    console.log(`━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━`);

    // Current state
    console.log(`Current holding: ${holding}`);
    console.log(`Balances: cbBTC: ${cbBalance.toFixed(8)}, WBTC: ${wbBalance.toFixed(8)}`);
    const currentBalance = holding === "CBBTC" ? cbBalance : wbBalance;
    console.log(`Current balance: ${currentBalance.toFixed(8)} BTC\n`);

    // Simulate quote for MAX balance
    // For demo, use different ratios each iteration
    const ratios = [1.003, 1.001, 0.997, 1.002, 1.004];
    const ratio = ratios[iteration - 1];

    // Calculate what the quote would be
    let swapInAmount: number;
    let swapOutAmount: number;
    if (holding === "CBBTC") {
      // Quote cbBTC -> WBTC
      swapInAmount = currentBalance;
      swapOutAmount = currentBalance * ratio;
    } else {
      // Quote WBTC -> cbBTC (reverse ratio)
      swapInAmount = currentBalance;
      swapOutAmount = currentBalance / ratio;
    }

    console.log(`Quote for MAX balance:`);
    console.log(`  ${swapInAmount.toFixed(8)} ${holding} → ${swapOutAmount.toFixed(8)} ${holding === "CBBTC" ? "WBTC" : "cbBTC"}`);
    console.log(`Ratio (standardized): ${ratio.toFixed(6)} (WBTC/cbBTC)`);
    const spread = Math.abs(ratio - 1);
    console.log(`Spread: ${(spread * 100).toFixed(4)}%\n`);

    // Decide action
    const action = decideAction(ratio, holding, config);
    console.log(`Action: ${action.type}\n`);

    if (action.type !== "HOLD") {
      // Execute swap (100%)
      console.log(`✅ SWAPPING 100%:`);
      console.log(`  ${swapInAmount.toFixed(8)} ${holding} → ${swapOutAmount.toFixed(8)} ${holding === "CBBTC" ? "WBTC" : "cbBTC"}`);
      
      const tokenGain = swapOutAmount - swapInAmount;
      const costs = swapInAmount * 0.0003; // ~0.03% costs
      const netGain = tokenGain - costs;
      
      console.log(`  Token gain: +${tokenGain.toFixed(8)} BTC`);
      console.log(`  Costs: -${costs.toFixed(8)} BTC`);
      console.log(`  Net gain: +${netGain.toFixed(8)} BTC\n`);

      // Update balances after swap
      if (holding === "CBBTC") {
        cbBalance = 0;
        wbBalance = swapOutAmount;
        holding = "WBTC";
        console.log(`After swap: Now holding ${wbBalance.toFixed(8)} WBTC`);
        console.log(`Next iteration will quote for MAX balance of WBTC → cbBTC\n`);
      } else {
        wbBalance = 0;
        cbBalance = swapOutAmount;
        holding = "CBBTC";
        console.log(`After swap: Now holding ${cbBalance.toFixed(8)} cbBTC`);
        console.log(`Next iteration will quote for MAX balance of cbBTC → WBTC\n`);
      }
    } else {
      console.log(`⏸️  HOLDING - No swap executed`);
      if (spread <= config.neutralBand) {
        console.log(`Reason: Neutral band (spread ${(spread * 100).toFixed(2)}% ≤ ${(config.neutralBand * 100).toFixed(2)}%)\n`);
      } else if (spread < config.upperThreshold) {
        console.log(`Reason: Below threshold (spread ${(spread * 100).toFixed(2)}% < ${(config.upperThreshold * 100).toFixed(2)}%)\n`);
      } else {
        console.log(`Reason: Already optimal (holding cheaper token)\n`);
      }
    }

    // Small delay for readability
    await new Promise(resolve => setTimeout(resolve, 500));
  }

  console.log("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━");
  console.log("📊 FINAL RESULTS:");
  console.log("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━");
  console.log(`Final balances:`);
  console.log(`  cbBTC: ${cbBalance.toFixed(8)} BTC`);
  console.log(`  WBTC: ${wbBalance.toFixed(8)} BTC`);
  console.log(`  Total: ${(cbBalance + wbBalance).toFixed(8)} BTC`);
  console.log(`  Current holding: ${holding}`);
  console.log(`  Started with: 0.5 BTC`);
  console.log(`  Net gain: +${((cbBalance + wbBalance) - 0.5).toFixed(8)} BTC`);
  console.log("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━");
}

main().catch((error) => {
  console.error("❌ Error:", error);
  process.exit(1);
});

