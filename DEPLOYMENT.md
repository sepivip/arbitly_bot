# Netlify Deployment Guide with Neon MCP

This guide explains how to deploy the Mean Reversion Bot to Netlify with Neon DB using Neon MCP tools.

## Prerequisites

1. **Netlify Account**: Sign up at [netlify.com](https://netlify.com)
2. **Neon DB Account**: Sign up at [neon.tech](https://neon.tech) and create a PostgreSQL database
3. **Neon MCP**: Installed and configured in Cursor
4. **GitHub Repository**: Push your code to GitHub

## Setup Steps

### 1. Neon Database Setup (Using Neon MCP)

Your Neon project is already set up:
- **Project ID**: `orange-butterfly-06862092`
- **Project Name**: `solbot`
- **Connection String**: Available via Neon MCP

The database schema has been created using Neon MCP tools. The following tables are ready:
- `trades` - Stores all executed trades
- `activities` - Stores activity logs
- `bot_state` - Stores current bot state

**Connection String** (for Netlify environment variables):
```
postgresql://neondb_owner:npg_kEMQqpKy9xA7@ep-gentle-pond-afjbsvod-pooler.c-2.us-west-2.aws.neon.tech/neondb?channel_binding=require&sslmode=require
```

### 2. Verify Database Schema (Optional)

If you need to recreate the schema, you can use the setup script:

```bash
# Set your DATABASE_URL
export DATABASE_URL="postgresql://neondb_owner:npg_kEMQqpKy9xA7@ep-gentle-pond-afjbsvod-pooler.c-2.us-west-2.aws.neon.tech/neondb?channel_binding=require&sslmode=require"

# Run setup script
npm run db:setup
```

Or use Neon MCP tools directly in Cursor to run SQL queries.

### 3. Deploy to Netlify

#### Option A: Via Netlify UI

1. Go to [app.netlify.com](https://app.netlify.com)
2. Click "Add new site" > "Import an existing project"
3. Connect your GitHub repository
4. Configure build settings:
   - **Build command**: `npm run build`
   - **Publish directory**: `public`
5. Add environment variables in Site settings > Environment variables:
   - `DATABASE_URL` - Your Neon DB connection string (from step 1)
   - `PRIVATE_KEY` - Your Solana wallet private key (base58)
   - `MAINNET_RPC` - Your Solana RPC endpoint
   - `DRY_RUN` - Set to `true` for testing, `false` for live trading

#### Option B: Via Netlify CLI

```bash
# Install Netlify CLI
npm install -g netlify-cli

# Login to Netlify
netlify login

# Initialize site
netlify init

# Set environment variables
netlify env:set DATABASE_URL "postgresql://neondb_owner:npg_kEMQqpKy9xA7@ep-gentle-pond-afjbsvod-pooler.c-2.us-west-2.aws.neon.tech/neondb?channel_binding=require&sslmode=require"
netlify env:set PRIVATE_KEY "your_private_key"
netlify env:set MAINNET_RPC "https://your-rpc-url"
netlify env:set DRY_RUN "true"

# Deploy
netlify deploy --prod
```

#### Option C: Using Netlify MCP (if available)

You can also use Netlify MCP tools in Cursor to:
- Create a new project
- Set environment variables
- Deploy the site

### 4. Verify Deployment

1. Check that your site is live at `https://your-site.netlify.app`
2. The scheduled function will run automatically every minute
3. View function logs in Netlify dashboard > Functions
4. Check database using Neon MCP tools to verify data is being stored

## Architecture

- **Static Dashboard**: Served from `public/index.html`
- **API Endpoint**: `/api/state` - Returns current bot state from database
- **Scheduled Function**: `bot-scheduled` - Runs every minute, executes bot logic
- **Database**: Neon PostgreSQL (project: `solbot`) stores all trades, activities, and bot state

## Using Neon MCP Tools

You can use Neon MCP tools in Cursor to:

1. **Query the database**:
   - Use `mcp_Neon_run_sql` to run queries
   - Check trades: `SELECT * FROM trades ORDER BY timestamp DESC LIMIT 10;`
   - Check activities: `SELECT * FROM activities ORDER BY timestamp DESC LIMIT 20;`
   - Check bot state: `SELECT * FROM bot_state;`

2. **Monitor database**:
   - Use `mcp_Neon_describe_project` to see project details
   - Use `mcp_Neon_get_connection_string` to get connection info
   - Use `mcp_Neon_list_slow_queries` to find performance issues

3. **Manage branches** (for testing):
   - Create development branches
   - Test schema changes
   - Merge back to production

## Environment Variables

Required in Netlify:
- `DATABASE_URL` - Neon PostgreSQL connection string (from your `solbot` project)
- `PRIVATE_KEY` - Solana wallet private key (base58 encoded)
- `MAINNET_RPC` - Solana mainnet RPC endpoint

Optional:
- `DRY_RUN` - Set to `true` for dry-run mode (default: `false`)

## Monitoring

- **Function Logs**: Netlify Dashboard > Functions > View logs
- **Database**: Use Neon MCP tools or Neon dashboard to check stored data
- **Dashboard**: Visit your Netlify site to view real-time metrics

## Troubleshooting

### Function Timeout
- Scheduled functions have a 30-second limit
- The bot runs once per minute to stay within limits

### Database Connection Issues
- Verify `DATABASE_URL` is set correctly in Netlify
- Use Neon MCP `mcp_Neon_get_connection_string` to get the latest connection string
- Check Neon dashboard for connection status
- Ensure database schema exists (use `npm run db:setup` or Neon MCP)

### Bot Not Running
- Check function logs in Netlify dashboard
- Verify environment variables are set
- Check that scheduled function is enabled
- Use Neon MCP to query `bot_state` table to see last update

### Database Queries via Neon MCP

Example queries you can run using Neon MCP:

```sql
-- Check recent trades
SELECT * FROM trades ORDER BY timestamp DESC LIMIT 10;

-- Check recent activities
SELECT * FROM activities ORDER BY timestamp DESC LIMIT 20;

-- Check current bot state
SELECT * FROM bot_state;

-- Get trade statistics
SELECT 
  COUNT(*) as total_trades,
  SUM(gain) as total_gain,
  AVG(gain) as avg_gain
FROM trades
WHERE type = 'SWAP';
```

## Quick Reference

**Neon Project Info:**
- Project ID: `orange-butterfly-06862092`
- Project Name: `solbot`
- Region: `aws-us-west-2`
- Database: `neondb`
- Default Branch: `production` (br-small-glitter-af5gna94)

**Connection String Format:**
```
postgresql://neondb_owner:npg_kEMQqpKy9xA7@ep-gentle-pond-afjbsvod-pooler.c-2.us-west-2.aws.neon.tech/neondb?channel_binding=require&sslmode=require
```

**Important Notes:**
- The connection string includes credentials - keep it secure
- Use environment variables in Netlify, never commit to git
- The database uses connection pooling for serverless environments
- All tables are created with proper indexes for performance
