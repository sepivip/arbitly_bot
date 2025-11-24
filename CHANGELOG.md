# Changelog

## [1.0.0] - 2025-11-22

### Added
- Mean-reversion trading bot for BTC wrappers (cbBTC ↔ WBTC)
- Strategy layer with decision logic (`src/strategy/`)
- Swap execution layer (`src/execution/`)
- Paper trading simulation mode
- Dry-run mode for safe testing
- Configuration system (`config/meanReversion.config.json`)
- PM2 deployment configuration
- Utility scripts for keypair generation, balance checking, and price monitoring

### Features
- Automated price monitoring via Jupiter Lite API
- Mean-reversion trading strategy with configurable thresholds
- Safety features: kill-switch for extreme spreads, error backoff
- Zero fees: Uses Jupiter Lite API (no platform fees, no API key required)

### Configuration
- Default threshold: 0.15% spread
- Poll interval: 5 seconds
- Slippage tolerance: 0.01% (1 BPS)
- Minimum trade size: 0.001 BTC
