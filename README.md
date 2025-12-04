# 🚀 Solana Mean Reversion Bot

A fully automated mean-reversion trading bot for Solana that watches BTC wrapper prices (cbBTC ↔ WBTC) and automatically swaps between them when spreads exceed configured thresholds, slowly growing your BTC stack.

## ✨ Features

- **Automated Trading**: Watches cbBTC ↔ WBTC price ratios via Jupiter Aggregator
- **Mean Reversion Strategy**: Swaps when spreads exceed thresholds (default: 0.15%)
- **Safety Features**: Kill-switch for extreme spreads, error backoff, dry-run mode
- **Paper Trading**: Simulation mode for testing strategies without real funds
- **Web Dashboard**: Real-time monitoring UI with live metrics, trade history, and activity logs
- **Zero Fees**: Uses Jupiter Lite API (no platform fees, no API key required)
- **Production Ready**: PM2 deployment configuration included

## 🚀 Quick Start

### 1. Install Dependencies

```bash
npm install
```

### 2. Configure Environment

```bash
cp .env.example .env
```

Edit `.env` with your credentials:

```env
# Solana Wallet Private Key (base58 encoded)
PRIVATE_KEY=your_base58_private_key_here

# Solana Mainnet RPC Endpoint
MAINNET_RPC=https://your-solana-rpc-url

# Mean Reversion Bot Configuration
DRY_RUN=false                    # Set to true for dry-run mode
POLL_INTERVAL_MS=5000            # Poll interval in milliseconds
TRADE_FRACTION=0.5               # Fraction of holding to trade (0.5 = 50%)
MIN_TRADE_BTC=0.001             # Minimum trade size in BTC
SLIPPAGE_BPS=1                   # Slippage in basis points (1 = 0.01%)
```

### 3. Generate Keypair (Optional)

```bash
npm run generate-keypair
```

### 4. Verify Setup

```bash
npm run sanity
```

### 5. Run the Bot

**Paper Trading (Simulation):**
```bash
npm run sim
```

**Live Trading (Dry Run):**
```bash
npm run bot:dry-run
```

**Live Trading (Real Swaps):**
```bash
npm run bot
```

**Live Trading with Web Dashboard:**
```bash
npm run bot:ui
```
Then open http://localhost:3000 in your browser to view the real-time dashboard.

## 📊 How It Works

### Strategy Overview

The bot accumulates **MORE BTC TOKENS** by catching spreads between wrapped BTC tokens (cbBTC ↔ WBTC). It assumes wrappers will balance back to parity over time.

### Trading Logic

1. **Price Detection**: Fetches direct quote cbBTC → WBTC via Jupiter Lite API
2. **Ratio Calculation**: Calculates `WBTC/cbBTC = outAmount/inAmount`
   - **Ratio > 1.0**: cbBTC is cheaper (get more WBTC per cbBTC)
   - **Ratio < 1.0**: cbBTC is more expensive (get less WBTC per cbBTC)
3. **Decision Making**: 
   - Checks current holding (cbBTC or WBTC)
   - Calculates spread: `|ratio - 1|`
   - Swaps when spread ≥ threshold AND holding expensive token
   - Holds otherwise

### Example Scenarios

**Scenario A: cbBTC is Cheaper (ratio > 1.0015)**
```
Quote: 1.0 cbBTC → 1.002 WBTC
Spread: +0.2%
Holding: CBBTC
Action: SWAP_TO_WBTC ✅
Result: Get 1.002 WBTC (gain +0.002 BTC tokens)
```

**Scenario B: cbBTC is Expensive (ratio < 0.9985)**
```
Quote: 1.0 cbBTC → 0.998 WBTC
Reverse: 1.0 WBTC → ~1.002 cbBTC
Spread: -0.2%
Holding: WBTC
Action: SWAP_TO_CBBTC ✅
Result: Get 1.002 cbBTC (gain +0.002 BTC tokens)
```

### Hold Conditions

- **Neutral Band**: Spread ≤ 0.10% (too small to be profitable)
- **Below Threshold**: 0.10% < spread < 0.15% (not large enough)
- **Already Optimal**: Spread ≥ 0.15% but holding cheaper token
- **Kill-Switch**: Spread > 1.00% (possible depeg, too risky)

## ⚙️ Configuration

Configuration is managed via `config/meanReversion.config.json`:

```json
{
  "upperThreshold": 0.0015,      // 0.15% - trigger swap when cbBTC cheaper
  "lowerThreshold": 0.0015,      // 0.15% - trigger swap when cbBTC expensive
  "neutralBand": 0.001,          // 0.10% - hold in this range
  "pollIntervalMs": 5000,         // Poll interval (5 seconds)
  "tradeFraction": 1.0,           // Trade 100% of balance
  "minTradeBtc": 0.001,          // Minimum trade size
  "slippageBps": 1,               // 0.01% slippage tolerance
  "extremeSpreadThreshold": 0.01, // 1.0% - kill switch threshold
  "maxConsecutiveErrors": 5,      // Max errors before backoff
  "errorBackoffMs": 60000         // 60s backoff after errors
}
```

## 📁 Project Structure

```
solana-mean-reversion-bot/
├── src/
│   ├── strategy/              # Trading strategy logic
│   │   ├── meanReversion.ts  # Core decision logic
│   │   ├── priceService.ts   # Jupiter quote fetching
│   │   └── types.ts          # Type definitions
│   ├── execution/            # Swap execution
│   │   └── executeSwap.ts    # Single-leg swap executor
│   ├── config/               # Configuration
│   │   ├── loadEnv.ts        # Environment variables
│   │   ├── program.ts        # Solana program setup
│   │   └── meanReversion.ts  # Config loader
│   ├── constant/             # Constants
│   │   ├── address.ts       # Token addresses
│   │   └── btcWrappers.ts   # BTC wrapper constants
│   ├── tools/                # Utility scripts
│   │   ├── generateKeypair.ts
│   │   ├── printBtcPrices.ts
│   │   └── checkBalance.ts
│   ├── main-mean-reversion.ts      # Live bot
│   └── main-mean-reversion-sim.ts  # Paper trading
├── config/
│   └── meanReversion.config.json   # Bot configuration
├── ecosystem.config.js              # PM2 configuration
└── .env.example                     # Environment template
```

## 🛠️ Available Scripts

| Script | Description |
|--------|-------------|
| `npm run sanity` | Verify environment setup |
| `npm run sim` | Paper trading simulation |
| `npm run bot` | Run live bot |
| `npm run bot:dry-run` | Run bot in dry-run mode |
| `npm run bot:ui` | Run live bot with web dashboard (http://localhost:3000) |
| `npm run bot:ui:dry-run` | Run bot in dry-run mode with web dashboard |
| `npm run generate-keypair` | Generate new Solana keypair |
| `npm run print-btc-prices` | Print current BTC wrapper prices |
| `npm run check-balance` | Check wallet balances |

## 🚀 Deployment

### PM2 Deployment

```bash
# Install PM2 globally
npm install -g pm2

# Start bot with PM2
pm2 start ecosystem.config.js

# View logs
pm2 logs

# Stop bot
pm2 stop mean-reversion-bot
```

### Environment Variables

Required environment variables:
- `PRIVATE_KEY`: Base58 encoded Solana wallet private key
- `MAINNET_RPC`: Solana mainnet RPC endpoint URL

Optional configuration (can be set in `.env` or `config/meanReversion.config.json`):
- `DRY_RUN`: Enable dry-run mode (default: `false`)
- `POLL_INTERVAL_MS`: Poll interval in milliseconds (default: `5000`)
- `SLIPPAGE_BPS`: Slippage tolerance in basis points (default: `1`)

## 🔒 Security

- ✅ `.env` file is properly ignored in `.gitignore`
- ✅ No hardcoded secrets in source code
- ✅ All secrets loaded from environment variables
- ✅ `.env.example` contains only placeholder values

**Never commit your `.env` file to version control!**

## 📝 Requirements

- Node.js 18+ 
- TypeScript 5+
- Solana wallet with BTC tokens (cbBTC or WBTC)
- Solana RPC endpoint (public or private)

## 🐛 Troubleshooting

### "PRIVATE_KEY not found"
- Ensure `.env` file exists and contains `PRIVATE_KEY`
- Check that `.env` is in the project root directory

### "Insufficient balance"
- Ensure wallet has sufficient SOL for transaction fees
- Check that wallet has cbBTC or WBTC tokens

### "Quote fetch failed"
- Verify RPC endpoint is working
- Check network connectivity
- Ensure Jupiter API is accessible

## 📄 License

ISC

## 🤝 Contributing

This is a personal project. For questions or issues, please open an issue on GitHub.

---

**⚠️ Disclaimer**: This bot trades real funds. Use at your own risk. Always test in dry-run mode first and start with small amounts.
