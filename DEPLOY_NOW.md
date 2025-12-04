# 🚀 Deploy Now - Step by Step

## Current Status

✅ **Neon Database**: Ready (project: `solbot`)  
✅ **Database Schema**: Created  
✅ **Code**: Ready for deployment  
⏳ **Netlify Site**: Needs to be created/linked  

## Quick Deployment (Choose One Method)

### Method 1: Netlify CLI (Interactive)

Run these commands in your terminal:

```bash
cd /Users/misha/DEXTrader/solana-mean-reversion-bot

# Step 1: Initialize Netlify (interactive)
netlify init
# When prompted:
# - Choose: "Create & configure a new project"
# - Site name: mean-reversion-bot
# - Build command: npm run build
# - Publish directory: public

# Step 2: Set environment variables
netlify env:set DATABASE_URL "postgresql://neondb_owner:npg_kEMQqpKy9xA7@ep-gentle-pond-afjbsvod-pooler.c-2.us-west-2.aws.neon.tech/neondb?channel_binding=require&sslmode=require"
netlify env:set PRIVATE_KEY "YOUR_BASE58_PRIVATE_KEY"
netlify env:set MAINNET_RPC "YOUR_SOLANA_RPC_URL"
netlify env:set DRY_RUN "true"

# Step 3: Deploy
netlify deploy --prod
```

### Method 2: Netlify UI (Easier)

1. **Go to**: https://app.netlify.com
2. **Click**: "Add new site" > "Import an existing project"
3. **Connect**: Your GitHub repository
4. **Settings**:
   - Build command: `npm run build`
   - Publish directory: `public`
5. **Environment Variables** (Site settings > Environment variables):
   ```
   DATABASE_URL = postgresql://neondb_owner:npg_kEMQqpKy9xA7@ep-gentle-pond-afjbsvod-pooler.c-2.us-west-2.aws.neon.tech/neondb?channel_binding=require&sslmode=require
   PRIVATE_KEY = your_base58_private_key
   MAINNET_RPC = https://your-solana-rpc-url
   DRY_RUN = true
   ```
6. **Deploy**: Click "Deploy site"

## What You Need

1. **PRIVATE_KEY**: Your Solana wallet private key (base58 encoded)
   - Get it from your `.env` file or generate: `npm run generate-keypair`

2. **MAINNET_RPC**: Your Solana RPC endpoint
   - Examples: Helius, QuickNode, Alchemy, or public RPC

3. **DATABASE_URL**: Already provided above (from Neon)

## After Deployment

1. **Visit your site**: `https://your-site-name.netlify.app`
2. **Check functions**: Netlify dashboard > Functions
3. **View logs**: Functions > `bot-scheduled` > Logs
4. **Monitor database**: Use Neon MCP to query data

## Verify It's Working

```sql
-- Check bot state (using Neon MCP)
SELECT * FROM bot_state;

-- Check recent activities
SELECT * FROM activities ORDER BY timestamp DESC LIMIT 5;
```

## Troubleshooting

- **Function not running?** Check logs in Netlify dashboard
- **Database errors?** Verify DATABASE_URL is correct
- **Build fails?** Check build logs in Netlify dashboard
