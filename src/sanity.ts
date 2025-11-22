import { Connection } from "@solana/web3.js";
import { bs58 } from "@coral-xyz/anchor/dist/cjs/utils/bytes";
import { Keypair } from "@solana/web3.js";
import { config } from "dotenv";

// Load env first to check if it exists
config();

const privateKey = process.env.PRIVATE_KEY;
const mainnetPRC = process.env.MAINNET_RPC;

async function main() {
  try {
    // Check if .env file exists and has required vars
    if (!privateKey) {
      console.error("❌ Error: PRIVATE_KEY not found in .env file");
      console.error("   Please create a .env file with your private key.");
      console.error("   You can generate one with: npm run generate-keypair");
      process.exit(1);
    }

    if (!mainnetPRC) {
      console.error("❌ Error: MAINNET_RPC not found in .env file");
      console.error("   Please add MAINNET_RPC to your .env file.");
      process.exit(1);
    }

    // Create connection
    const connection = new Connection(mainnetPRC, "confirmed");
    
    // Derive wallet from private key
    let payer: Keypair;
    try {
      payer = Keypair.fromSecretKey(bs58.decode(privateKey));
    } catch (error) {
      console.error("❌ Error: Invalid PRIVATE_KEY format");
      console.error("   Private key must be base58 encoded.");
      console.error("   Error details:", error);
      process.exit(1);
    }
    
    // Get current slot
    const slot = await connection.getSlot();
    
    // Print results
    console.log("✅ Sanity check passed!");
    console.log("📡 Current slot:", slot);
    console.log("🔑 Wallet public key:", payer.publicKey.toBase58());
    console.log("🌐 RPC endpoint:", mainnetPRC);
    
  } catch (error: any) {
    console.error("❌ Sanity check failed:", error.message || error);
    if (error.message?.includes("fetch")) {
      console.error("   This might be an RPC connection issue. Check your MAINNET_RPC endpoint.");
    }
    process.exit(1);
  }
}

main().catch((error) => {
  console.error("❌ Unexpected error:", error);
  process.exit(1);
});

