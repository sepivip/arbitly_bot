import { Connection, PublicKey } from "@solana/web3.js";
import { getAssociatedTokenAddressSync, getAccount } from "@solana/spl-token";
import { connection, payer } from "../config/program";
import { TOKENS } from "../constant/address";

async function checkBalance() {
  console.log("🔍 Checking wallet balances...");
  console.log("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━");
  console.log(`Wallet: ${payer.publicKey.toBase58()}\n`);

  try {
    // Check cbBTC balance
    const cbAta = getAssociatedTokenAddressSync(TOKENS.CBBTC.mint, payer.publicKey);
    let cbBalance = 0;
    try {
      const cbAccount = await getAccount(connection, cbAta);
      cbBalance = Number(cbAccount.amount) / 10 ** TOKENS.CBBTC.decimals;
    } catch (error: any) {
      const errorMsg = error.message || error.toString();
      if (
        errorMsg.includes("could not find account") ||
        errorMsg.includes("TokenAccountNotFoundError") ||
        errorMsg.includes("Invalid param: could not find account")
      ) {
        cbBalance = 0;
      } else {
        throw error;
      }
    }

    // Check WBTC balance
    const wbAta = getAssociatedTokenAddressSync(TOKENS.WBTC.mint, payer.publicKey);
    let wbBalance = 0;
    try {
      const wbAccount = await getAccount(connection, wbAta);
      wbBalance = Number(wbAccount.amount) / 10 ** TOKENS.WBTC.decimals;
    } catch (error: any) {
      const errorMsg = error.message || error.toString();
      if (
        errorMsg.includes("could not find account") ||
        errorMsg.includes("TokenAccountNotFoundError") ||
        errorMsg.includes("Invalid param: could not find account")
      ) {
        wbBalance = 0;
      } else {
        throw error;
      }
    }

    const totalBtc = cbBalance + wbBalance;
    const holding = cbBalance > wbBalance ? "CBBTC" : wbBalance > cbBalance ? "WBTC" : cbBalance > 0 ? "CBBTC" : "NONE";

    console.log("Balances:");
    console.log(`  cbBTC: ${cbBalance.toFixed(8)} BTC`);
    console.log(`  WBTC: ${wbBalance.toFixed(8)} BTC`);
    console.log(`  Total: ${totalBtc.toFixed(8)} BTC`);
    console.log(`  Current holding: ${holding}`);
    console.log("");

    if (totalBtc > 0) {
      console.log("✅ Wallet has BTC balance!");
      console.log(`   Bot will quote for MAX balance: ${holding === "CBBTC" ? cbBalance.toFixed(8) : wbBalance.toFixed(8)} ${holding}`);
    } else {
      console.log("⚠️  No BTC balance found");
      console.log("   Please fund your wallet with cbBTC or WBTC");
    }

    console.log("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━");
  } catch (error: any) {
    console.error("❌ Error checking balance:", error.message || error);
    console.error("Full error:", error);
    process.exit(1);
  }
}

checkBalance().catch(console.error);

