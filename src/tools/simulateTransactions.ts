import { decideAction } from "../strategy/meanReversion";
import { loadMeanReversionConfig } from "../config/meanReversion";
import { Holding } from "../strategy/types";

/**
 * Simulates 10 transactions with different amounts and scenarios
 * Run with: npm run simulate-transactions
 */
async function main() {
  console.log("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━");
  console.log("🧪 SIMULATING 10 TRANSACTIONS");
  console.log("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n");

  const config = loadMeanReversionConfig();

  // Test scenarios with different amounts and ratios
  const scenarios = [
    {
      amount: 0.001,
      ratio: 1.003,
      holding: "CBBTC" as Holding,
      desc: "Small amount, cbBTC cheaper (above threshold)",
    },
    {
      amount: 0.01,
      ratio: 0.997,
      holding: "WBTC" as Holding,
      desc: "Small amount, cbBTC expensive (above threshold)",
    },
    {
      amount: 0.1,
      ratio: 1.002,
      holding: "CBBTC" as Holding,
      desc: "Medium amount, below threshold",
    },
    {
      amount: 0.5,
      ratio: 1.001,
      holding: "CBBTC" as Holding,
      desc: "Large amount, neutral band",
    },
    {
      amount: 1.0,
      ratio: 1.0025,
      holding: "CBBTC" as Holding,
      desc: "1 BTC, at threshold",
    },
    {
      amount: 0.05,
      ratio: 1.003,
      holding: "WBTC" as Holding,
      desc: "Medium amount, already optimal",
    },
    {
      amount: 0.2,
      ratio: 0.9975,
      holding: "WBTC" as Holding,
      desc: "Medium amount, at threshold (reverse)",
    },
    {
      amount: 0.005,
      ratio: 1.0,
      holding: "CBBTC" as Holding,
      desc: "Small amount, perfect parity",
    },
    {
      amount: 2.0,
      ratio: 1.004,
      holding: "CBBTC" as Holding,
      desc: "Large amount, strong spread",
    },
    {
      amount: 0.1,
      ratio: 1.02,
      holding: "CBBTC" as Holding,
      desc: "Medium amount, kill-switch trigger",
    },
  ];

  scenarios.forEach((scenario, index) => {
    const spread = Math.abs(scenario.ratio - 1);
    const spreadPercent = (spread * 100).toFixed(2);
    const action = decideAction(scenario.ratio, scenario.holding, config);

    // Calculate what would happen if swapping
    let swapResult = "";
    let tokenGain = "";
    let netProfit = "";

    if (action.type === "SWAP_TO_WBTC") {
      const outAmount = scenario.amount * scenario.ratio;
      const gain = outAmount - scenario.amount;
      const costs = scenario.amount * 0.0003; // ~0.03% costs
      const net = gain - costs;
      swapResult = `${scenario.amount.toFixed(8)} cbBTC → ${outAmount.toFixed(8)} WBTC`;
      tokenGain = `+${gain.toFixed(8)} BTC tokens`;
      netProfit = `Net: +${net.toFixed(8)} BTC (after ~0.03% costs)`;
    } else if (action.type === "SWAP_TO_CBBTC") {
      // Reverse quote: if 1 cbBTC -> 0.997 WBTC, then 1 WBTC -> ~1.003 cbBTC
      const reverseRatio = 1 / scenario.ratio;
      const outAmount = scenario.amount * reverseRatio;
      const gain = outAmount - scenario.amount;
      const costs = scenario.amount * 0.0003; // ~0.03% costs
      const net = gain - costs;
      swapResult = `${scenario.amount.toFixed(8)} WBTC → ${outAmount.toFixed(8)} cbBTC`;
      tokenGain = `+${gain.toFixed(8)} BTC tokens`;
      netProfit = `Net: +${net.toFixed(8)} BTC (after ~0.03% costs)`;
    }

    // Check kill-switch first (overrides decision)
    const isKillSwitch = spread > config.extremeSpreadThreshold;
    const finalAction = isKillSwitch ? { type: "HOLD" as const } : action;

    const actionIcon =
      finalAction.type === "HOLD"
        ? isKillSwitch
          ? "🚨"
          : "⏸️"
        : "✅";

    console.log(`Transaction #${index + 1}:`);
    console.log(`━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━`);
    console.log(`Description: ${scenario.desc}`);
    console.log(`Amount: ${scenario.amount.toFixed(8)} BTC`);
    console.log(`Ratio: ${scenario.ratio.toFixed(6)} (WBTC/cbBTC)`);
    console.log(`Spread: ${spreadPercent}%`);
    console.log(`Holding: ${scenario.holding}`);
    console.log(`Action: ${actionIcon} ${finalAction.type}`);

    if (finalAction.type !== "HOLD") {
      console.log(`Swap: ${swapResult}`);
      console.log(`Token Gain: ${tokenGain}`);
      console.log(`${netProfit}`);
    } else {
      if (isKillSwitch) {
        console.log(`Reason: 🚨 KILL-SWITCH (spread ${spreadPercent}% > ${(config.extremeSpreadThreshold * 100).toFixed(2)}%)`);
        console.log(`        Possible depeg detected - skipping trade for safety`);
      } else if (spread <= config.neutralBand) {
        console.log(`Reason: Neutral band (spread ${spreadPercent}% ≤ ${(config.neutralBand * 100).toFixed(2)}%)`);
      } else if (spread < config.upperThreshold) {
        console.log(`Reason: Below threshold (spread ${spreadPercent}% < ${(config.upperThreshold * 100).toFixed(2)}%)`);
      } else {
        console.log(`Reason: Already optimal (holding cheaper token)`);
      }
    }

    console.log("");
  });

  // Summary (accounting for kill-switch)
  const swapCount = scenarios.filter((s) => {
    const spread = Math.abs(s.ratio - 1);
    const isKillSwitch = spread > config.extremeSpreadThreshold;
    if (isKillSwitch) return false;
    return decideAction(s.ratio, s.holding, config).type !== "HOLD";
  }).length;
  const holdCount = scenarios.length - swapCount;

  console.log("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━");
  console.log("📊 SUMMARY:");
  console.log("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━");
  console.log(`Total scenarios: ${scenarios.length}`);
  console.log(`✅ Would SWAP: ${swapCount}`);
  console.log(`⏸️  Would HOLD: ${holdCount}`);
  console.log("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━");
}

main().catch((error) => {
  console.error("❌ Error:", error);
  process.exit(1);
});

