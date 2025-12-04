# Step-by-Step Deployment Guide

## Prerequisites Checklist

- ✅ Neon database set up (project: `solbot`)
- ✅ Database schema created
- ✅ Netlify CLI installed
- ✅ Code ready for deployment

## Deployment Steps

### Option 1: Quick Deploy (Recommended)

Run the deployment script:

```bash
cd /Users/misha/DEXTrader/solana-mean-reversion-bot
./scripts/deploy.sh
```

The script will guide you through:
1. Linking to Netlify (create new or use existing)
2. Setting environment variables
3. Deploying to production

### Option 2: Manual Deployment

#### Step 1: Link to Netlify

```bash
cd /Users/misha/DEXTrader/solana-mean-reversion-bot
netlify init
```

Choose: **"Create & configure a new project"**
- Site name: `mean-reversion-bot` (or your preferred name)
- Build command: `npm run build`
- Publish directory: `public`

#### Step 2: Set Environment Variables

You'll need these values:

**DATABASE_URL** (from Neon):
```
postgresql://neondb_owner:npg_kEMQqpKy9xA7@ep-gentle-pond-afjbsvod-pooler.c-2.us-west-2.aws.neon.tech/neondb?channel_binding=require&sslmode=require
```

**PRIVATE_KEY**: Your Solana wallet private key (base58 encoded)

**MAINNET_RPC**: Your Solana RPC endpoint URL

Set them with:

```bash
netlify env:set DATABASE_URL "postgresql://neondb_owner:npg_kEMQqpKy9xA7@ep-gentle-pond-afjbsvod-pooler.c-2.us-west-2.aws.neon.tech/neondb?channel_binding=require&sslmode=require"
netlify env:set PRIVATE_KEY "your_base58_private_key_here"
netlify env:set MAINNET_RPC "https://your-solana-rpc-url"
netlify env:set DRY_RUN "true"  # Set to "false" for live trading
```

#### Step 3: Deploy

```bash
# Deploy to production
netlify deploy --prod
```

Or deploy a preview first:

```bash
# Deploy preview
netlify deploy
```

### Option 3: Deploy via Netlify UI

1. **Go to Netlify Dashboard**: https://app.netlify.com
2. **Add new site** > **Import an existing project**
3. **Connect to Git** (GitHub/GitLab/Bitbucket)
4. **Select your repository**: `solana-mean-reversion-bot`
5. **Configure build settings**:
   - Build command: `npm run build`
   - Publish directory: `public`
6. **Add environment variables**:
   - Go to Site settings > Environment variables
   - Add all required variables (see Step 2 above)
7. **Deploy**: Click "Deploy site"

## Verify Deployment

1. **Check site URL**: Your site will be at `https://your-site-name.netlify.app`
2. **Check functions**: Go to Functions tab in Netlify dashboard
3. **Check scheduled function**: The `bot-scheduled` function should run every minute
4. **View logs**: Click on function name to see execution logs
5. **Test dashboard**: Visit your site URL to see the dashboard

## Post-Deployment

### Verify Database Connection

Use Neon MCP to check if data is being stored:

```sql
-- Check if bot state exists
SELECT * FROM bot_state;

-- Check for activities
SELECT * FROM activities ORDER BY timestamp DESC LIMIT 5;
```

### Monitor Function Logs

In Netlify dashboard:
- Go to Functions
- Click on `bot-scheduled`
- View logs to see execution status

### Test the Bot

1. Visit your dashboard URL
2. Wait for the scheduled function to run (every minute)
3. Check if data appears in the dashboard
4. Verify trades/activities are stored in Neon DB

## Troubleshooting

### Function Not Running
- Check function logs in Netlify dashboard
- Verify environment variables are set correctly
- Check that scheduled function is enabled

### Database Connection Errors
- Verify `DATABASE_URL` is correct
- Check Neon dashboard for connection status
- Use Neon MCP to test connection

### Build Errors
- Check build logs in Netlify dashboard
- Verify `package.json` has all dependencies
- Ensure `netlify.toml` is configured correctly

## Next Steps

Once deployed:
1. ✅ Monitor function logs
2. ✅ Check database for stored data
3. ✅ Test dashboard functionality
4. ✅ Set `DRY_RUN=false` when ready for live trading

