/**
 * Diagnostic tool to check TSLA token balances
 * Run with: npm run check-tsla-balance
 */

import { getConnection, getPayer } from "../config/program";
import { TOKENS } from "../constant/address";
import { getAssociatedTokenAddressSync, getAccount } from "@solana/spl-token";

async function checkTslaBalance() {
  console.log("🔍 Checking TSLA token balances...");
  console.log("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━");
  
  const connection = await getConnection();
  const payer = await getPayer();
  const walletAddress = payer.publicKey.toBase58();
  
  console.log(`\nWallet: ${walletAddress}`);
  console.log(`Solscan: https://solscan.io/account/${walletAddress}`);
  console.log(`Solana Explorer: https://explorer.solana.com/address/${walletAddress}\n`);

  // Check TSLAx
  console.log("TSLAx Token:");
  console.log(`  Mint: ${TOKENS.TSLAX.mint.toBase58()}`);
  const tslaXAta = getAssociatedTokenAddressSync(TOKENS.TSLAX.mint, payer.publicKey);
  console.log(`  Associated Token Account: ${tslaXAta.toBase58()}`);
  
  try {
    const tslaXAccount = await getAccount(connection, tslaXAta);
    const tslaXBalance = Number(tslaXAccount.amount) / 10 ** TOKENS.TSLAX.decimals;
    console.log(`  ✅ Balance: ${tslaXBalance.toFixed(8)} TSLAx`);
    console.log(`  Raw amount: ${tslaXAccount.amount.toString()}`);
  } catch (error: any) {
    const errorMsg = error.message || error.toString();
    console.log(`  ❌ Error: ${errorMsg}`);
    if (
      errorMsg.includes("could not find account") ||
      errorMsg.includes("TokenAccountNotFoundError") ||
      errorMsg.includes("Invalid param: could not find account")
    ) {
      console.log(`  ⚠️  Associated Token Account does not exist`);
      console.log(`  💡 You need to receive TSLAx tokens first to create the account`);
    }
  }

  console.log("\n");

  // Check TSLAr
  console.log("TSLAr Token:");
  console.log(`  Mint: ${TOKENS.TSLAR.mint.toBase58()}`);
  const tslaRAta = getAssociatedTokenAddressSync(TOKENS.TSLAR.mint, payer.publicKey);
  console.log(`  Associated Token Account: ${tslaRAta.toBase58()}`);
  
  try {
    const tslaRAccount = await getAccount(connection, tslaRAta);
    const tslaRBalance = Number(tslaRAccount.amount) / 10 ** TOKENS.TSLAR.decimals;
    console.log(`  ✅ Balance: ${tslaRBalance.toFixed(8)} TSLAr`);
    console.log(`  Raw amount: ${tslaRAccount.amount.toString()}`);
  } catch (error: any) {
    const errorMsg = error.message || error.toString();
    console.log(`  ❌ Error: ${errorMsg}`);
    if (
      errorMsg.includes("could not find account") ||
      errorMsg.includes("TokenAccountNotFoundError") ||
      errorMsg.includes("Invalid param: could not find account")
    ) {
      console.log(`  ⚠️  Associated Token Account does not exist`);
      console.log(`  💡 You need to receive TSLAr tokens first to create the account`);
    }
  }

  console.log("\n━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━");
  console.log("\n💡 Note: If balances show 0, you may need to:");
  console.log("   1. Verify the token addresses are correct");
  console.log("   2. Receive TSLA tokens to your wallet (this creates the ATA)");
  console.log("   3. Check that you're using the correct wallet");
}

checkTslaBalance().catch(console.error);

