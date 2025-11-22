import { decideAction, defaultConfig } from "../strategy/meanReversion";

/**
 * Test harness for mean reversion decision logic
 * Run with: npm run test-mean-reversion
 */
function main() {
  const cfg = defaultConfig;

  console.log("🧪 Testing mean reversion decision logic");
  console.log("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━");
  console.log(`Config: upperThreshold=${cfg.upperThreshold}, lowerThreshold=${cfg.lowerThreshold}, neutralBand=${cfg.neutralBand}`);
  console.log("\n");

  // Test cases
  const testCases = [
    { ratio: 1.004, holding: "CBBTC" as const, expected: "SWAP_TO_WBTC", description: "cbBTC cheaper (ratio > 1.003), holding cbBTC" },
    { ratio: 0.996, holding: "WBTC" as const, expected: "SWAP_TO_CBBTC", description: "cbBTC expensive (ratio < 0.997), holding WBTC" },
    { ratio: 1.0005, holding: "CBBTC" as const, expected: "HOLD", description: "Within neutral band" },
    { ratio: 1.002, holding: "CBBTC" as const, expected: "HOLD", description: "Above neutral but below threshold" },
    { ratio: 0.998, holding: "WBTC" as const, expected: "HOLD", description: "Below neutral but above threshold" },
    { ratio: 1.005, holding: "WBTC" as const, expected: "HOLD", description: "cbBTC cheaper but holding WBTC (no action)" },
    { ratio: 0.995, holding: "CBBTC" as const, expected: "HOLD", description: "cbBTC expensive (0.5% spread) but holding cbBTC - would lose tokens, so HOLD" },
  ];

  let passed = 0;
  let failed = 0;

  testCases.forEach((testCase, index) => {
    const action = decideAction(testCase.ratio, testCase.holding, cfg);
    const result = action.type === testCase.expected;
    
    if (result) {
      passed++;
      console.log(`✅ Test ${index + 1}: ${testCase.description}`);
      console.log(`   Ratio: ${testCase.ratio}, Holding: ${testCase.holding} → Action: ${action.type}`);
    } else {
      failed++;
      console.log(`❌ Test ${index + 1}: ${testCase.description}`);
      console.log(`   Ratio: ${testCase.ratio}, Holding: ${testCase.holding}`);
      console.log(`   Expected: ${testCase.expected}, Got: ${action.type}`);
    }
    console.log("");
  });

  console.log("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━");
  console.log(`Results: ${passed} passed, ${failed} failed`);
  
  if (failed === 0) {
    console.log("🎉 All tests passed!");
  } else {
    console.log("⚠️  Some tests failed. Review the logic.");
    process.exit(1);
  }
}

main();

