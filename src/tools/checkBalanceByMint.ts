/**
 * Check token balance by mint address
 * Run with: npm run check-balance-by-mint <mint-address>
 * Or: npm run check-balance-by-mint to check all configured tokens
 */

import { Connection, PublicKey } from "@solana/web3.js";
import { getAssociatedTokenAddressSync, getAccount, getMint } from "@solana/spl-token";
import { getConnection, getPayer } from "../config/program";
import { TOKENS } from "../constant/address";

async function checkBalanceByMint(mintAddress?: string) {
  const connection = await getConnection();
  const payer = await getPayer();
  const walletAddress = payer.publicKey.toBase58();
  
  console.log("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━");
  console.log("🔍 Checking Token Balance by Mint Address");
  console.log("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━");
  console.log(`\nWallet: ${walletAddress}`);
  console.log(`Solscan: https://solscan.io/account/${walletAddress}\n`);

  if (mintAddress) {
    // Check specific mint address
    await checkSingleMint(connection, payer, mintAddress);
  } else {
    // Check all configured tokens
    console.log("Checking all configured tokens:\n");
    
    const tokensToCheck = [
      { name: "TSLAx", mint: TOKENS.TSLAX.mint, decimals: TOKENS.TSLAX.decimals },
      { name: "TSLAr", mint: TOKENS.TSLAR.mint, decimals: TOKENS.TSLAR.decimals },
      { name: "cbBTC", mint: TOKENS.CBBTC.mint, decimals: TOKENS.CBBTC.decimals },
      { name: "WBTC", mint: TOKENS.WBTC.mint, decimals: TOKENS.WBTC.decimals },
    ];

    for (const token of tokensToCheck) {
      await checkSingleMint(connection, payer, token.mint.toBase58(), token.name, token.decimals);
      console.log("");
    }
  }

  console.log("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━");
}

async function checkSingleMint(
  connection: Connection,
  payer: any,
  mintAddress: string,
  tokenName?: string,
  decimals?: number
) {
  try {
    const mint = new PublicKey(mintAddress);
    
    // Get mint info to determine decimals if not provided
    let tokenDecimals = decimals;
    if (!tokenDecimals) {
      try {
        const mintInfo = await getMint(connection, mint);
        tokenDecimals = mintInfo.decimals;
      } catch (error) {
        console.log(`❌ Could not fetch mint info for ${mintAddress}`);
        return;
      }
    }

    const name = tokenName || mintAddress.substring(0, 8) + "...";
    console.log(`${name}:`);
    console.log(`  Mint: ${mintAddress}`);
    
    // Get associated token account
    const ata = getAssociatedTokenAddressSync(mint, payer.publicKey);
    console.log(`  ATA: ${ata.toBase58()}`);
    
    // Check if account exists and get balance
    try {
      const account = await getAccount(connection, ata);
      const balance = Number(account.amount) / 10 ** tokenDecimals;
      console.log(`  ✅ Balance: ${balance.toFixed(tokenDecimals)}`);
      console.log(`  Raw amount: ${account.amount.toString()}`);
      console.log(`  Owner: ${account.owner.toBase58()}`);
      
      // Check if account is frozen or closed
      if (account.state === 1) {
        console.log(`  ⚠️  Account is frozen`);
      }
      if (account.state === 2) {
        console.log(`  ⚠️  Account is closed`);
      }
    } catch (error: any) {
      const errorMsg = error.message || error.toString();
      console.log(`  ❌ Error: ${errorMsg}`);
      
      if (
        errorMsg.includes("could not find account") ||
        errorMsg.includes("TokenAccountNotFoundError") ||
        errorMsg.includes("Invalid param: could not find account")
      ) {
        console.log(`  ⚠️  Associated Token Account does not exist`);
        console.log(`  💡 Send tokens to wallet to create the ATA`);
      } else {
        console.log(`  💡 Unexpected error - check mint address is valid`);
      }
    }
  } catch (error: any) {
    console.log(`❌ Invalid mint address: ${mintAddress}`);
    console.log(`   Error: ${error.message || error}`);
  }
}

// Get mint address from command line args
const mintAddress = process.argv[2];

checkBalanceByMint(mintAddress).catch(console.error);

