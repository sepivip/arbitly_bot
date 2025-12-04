#!/bin/bash

# Deployment script for Mean Reversion Bot to Netlify

set -e

echo "🚀 Deploying Mean Reversion Bot to Netlify..."
echo ""

# Check if Netlify CLI is installed
if ! command -v netlify &> /dev/null; then
    echo "❌ Netlify CLI is not installed"
    echo "   Install it with: npm install -g netlify-cli"
    exit 1
fi

# Check if linked to a site
if [ ! -f ".netlify/state.json" ]; then
    echo "📦 Linking to Netlify site..."
    echo "   Please choose: Create & configure a new project"
    netlify init
fi

# Get environment variables
echo ""
echo "🔐 Setting up environment variables..."
echo "   You'll need to provide:"
echo "   - DATABASE_URL (from Neon)"
echo "   - PRIVATE_KEY (Solana wallet)"
echo "   - MAINNET_RPC (Solana RPC endpoint)"
echo ""

read -p "Enter DATABASE_URL: " DATABASE_URL
read -p "Enter PRIVATE_KEY: " PRIVATE_KEY
read -p "Enter MAINNET_RPC: " MAINNET_RPC
read -p "DRY_RUN (true/false) [default: true]: " DRY_RUN
DRY_RUN=${DRY_RUN:-true}

# Set environment variables
netlify env:set DATABASE_URL "$DATABASE_URL"
netlify env:set PRIVATE_KEY "$PRIVATE_KEY"
netlify env:set MAINNET_RPC "$MAINNET_RPC"
netlify env:set DRY_RUN "$DRY_RUN"

echo ""
echo "✅ Environment variables set!"
echo ""

# Deploy
echo "🚀 Deploying to Netlify..."
netlify deploy --prod

echo ""
echo "✅ Deployment complete!"
echo "   Your site should be live at the URL shown above"
echo "   Check function logs in Netlify dashboard"

