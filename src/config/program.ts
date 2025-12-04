import { AnchorProvider, Program } from "@coral-xyz/anchor";
import NodeWallet from "@coral-xyz/anchor/dist/cjs/nodewallet.js";
import { bs58 } from "@coral-xyz/anchor/dist/cjs/utils/bytes.js";
import { Connection, Keypair } from "@solana/web3.js";
import { mainnetPRC, privateKey } from "./loadEnv";

const connection = new Connection(mainnetPRC, "processed")
const payer = Keypair.fromSecretKey(bs58.decode(privateKey));

// Lazy load program to avoid JSON import issues in ES modules
// Only load when actually needed (not used by netlify-bot)
let _program: Program<any> | null = null;
function getProgram() {
  if (!_program) {
    // Dynamic import to avoid ES module issues with JSON
    const idl = require("../idl/idl.json");
    const { JupiterRouteV6 } = require("../idl/types");
    const wallet = new NodeWallet(payer);
    const provider = new AnchorProvider(connection, wallet, {
      commitment: 'confirmed',
      preflightCommitment: 'confirmed',
    });
    _program = new Program(idl as JupiterRouteV6, provider);
  }
  return _program;
}

export {
    getProgram,
    payer,
    connection
}

// For backward compatibility, export program as a getter
export const program = new Proxy({} as any, {
  get(target, prop) {
    return getProgram()[prop as keyof typeof _program];
  }
});