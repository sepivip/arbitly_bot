# Neon Database Setup Guide

This guide shows how to use Neon MCP tools to manage your database.

## Your Neon Project

- **Project ID**: `orange-butterfly-06862092`
- **Project Name**: `solbot`
- **Region**: `aws-us-west-2`
- **Database**: `neondb`
- **Default Branch**: `production` (br-small-glitter-af5gna94)

## Database Schema

The following tables have been created:

### `trades` Table
Stores all executed trades:
- `id` - Primary key
- `timestamp` - When the trade occurred
- `type` - Trade type ('SWAP', 'DRY_RUN_SWAP')
- `from` - Source token ('CBBTC' or 'WBTC')
- `to` - Destination token ('CBBTC' or 'WBTC')
- `amount` - Trade amount in BTC
- `gain` - Profit/loss in BTC
- `signature` - Solana transaction signature
- `created_at` - Record creation timestamp

### `activities` Table
Stores activity logs:
- `id` - Primary key
- `timestamp` - When the activity occurred
- `message` - Activity message
- `type` - Activity type ('info', 'success', 'warning', 'error')
- `created_at` - Record creation timestamp

### `bot_state` Table
Stores current bot state:
- `id` - Primary key
- `status` - Bot status ('running', 'stopped', 'error')
- `start_time` - When the bot started
- `iteration` - Current iteration number
- `holding` - Current holding ('CBBTC' or 'WBTC')
- `cb_balance` - Current cbBTC balance
- `wb_balance` - Current WBTC balance
- `total_btc` - Total BTC balance
- `initial_btc` - Initial BTC balance
- `ratio` - Current price ratio
- `spread` - Current spread
- `action` - Current action
- `consecutive_errors` - Error count
- `last_update` - Last update timestamp
- `updated_at` - Record update timestamp

## Using Neon MCP Tools

### Get Connection String
Use `mcp_Neon_get_connection_string` with project ID `orange-butterfly-06862092`

### Run SQL Queries
Use `mcp_Neon_run_sql` to execute queries:

**Check recent trades:**
```sql
SELECT * FROM trades ORDER BY timestamp DESC LIMIT 10;
```

**Check recent activities:**
```sql
SELECT * FROM activities ORDER BY timestamp DESC LIMIT 20;
```

**Check bot state:**
```sql
SELECT * FROM bot_state;
```

**Get trade statistics:**
```sql
SELECT 
  COUNT(*) as total_trades,
  SUM(gain) as total_gain,
  AVG(gain) as avg_gain,
  MAX(gain) as max_gain,
  MIN(gain) as min_gain
FROM trades
WHERE type = 'SWAP';
```

### Monitor Performance
Use `mcp_Neon_list_slow_queries` to find slow queries

### Manage Branches
- Use `mcp_Neon_create_branch` to create development branches
- Use `mcp_Neon_describe_branch` to see branch details
- Use `mcp_Neon_delete_branch` to clean up test branches

## Local Development

For local development, set the DATABASE_URL:

```bash
export DATABASE_URL="postgresql://neondb_owner:npg_kEMQqpKy9xA7@ep-gentle-pond-afjbsvod-pooler.c-2.us-west-2.aws.neon.tech/neondb?channel_binding=require&sslmode=require"
```

Then run the setup script:
```bash
npm run db:setup
```

## Security Notes

⚠️ **Important**: The connection string contains credentials. Never commit it to git!

- Store in Netlify environment variables
- Use `.env` file locally (already in `.gitignore`)
- Rotate credentials if exposed

