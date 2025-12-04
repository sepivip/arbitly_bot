# Quick Deployment Commands

## Your Neon Database Info

- **Project**: `solbot` (orange-butterfly-06862092)
- **Connection String**: 
  ```
  postgresql://neondb_owner:npg_kEMQqpKy9xA7@ep-gentle-pond-afjbsvod-pooler.c-2.us-west-2.aws.neon.tech/neondb?channel_binding=require&sslmode=require
  ```

## Deployment Commands

### 1. Initialize Netlify Site

```bash
cd /Users/misha/DEXTrader/solana-mean-reversion-bot
netlify init
```

When prompted:
- Choose: **"Create & configure a new project"**
- Site name: `mean-reversion-bot`
- Build command: `npm run build`
- Publish directory: `public`

### 2. Set Environment Variables

Replace the values with your actual credentials:

```bash
# Database (already set up)
netlify env:set DATABASE_URL "postgresql://neondb_owner:npg_kEMQqpKy9xA7@ep-gentle-pond-afjbsvod-pooler.c-2.us-west-2.aws.neon.tech/neondb?channel_binding=require&sslmode=require"

# Your Solana wallet private key (base58)
netlify env:set PRIVATE_KEY "your_base58_private_key_here"

# Your Solana RPC endpoint
netlify env:set MAINNET_RPC "https://your-solana-rpc-url"

# Start in dry-run mode (set to false for live trading)
netlify env:set DRY_RUN "true"
```

### 3. Deploy

```bash
# Deploy to production
netlify deploy --prod
```

## Verify Deployment

1. **Get your site URL**: `netlify open:site`
2. **Check functions**: `netlify open:functions`
3. **View logs**: `netlify functions:log bot-scheduled`

## What Happens Next

- ✅ Scheduled function runs every minute
- ✅ Bot checks prices and executes trades
- ✅ All data stored in Neon DB
- ✅ Dashboard shows real-time metrics

## Need Help?

- Check `DEPLOYMENT_STEPS.md` for detailed guide
- Check Netlify dashboard for function logs
- Use Neon MCP to query database

