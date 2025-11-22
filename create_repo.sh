#!/bin/bash
# Script to create new GitHub repo and push checkpoint

set -e

echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo "🚀 Creating New GitHub Repository"
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo ""

# Get repo name (default: solana-mean-reversion-bot)
REPO_NAME="${1:-solana-mean-reversion-bot}"

# Check if GitHub CLI is installed
if command -v gh &> /dev/null; then
    echo "✅ GitHub CLI found"
    echo ""
    echo "Creating repository: $REPO_NAME"
    echo "This will create a PRIVATE repository"
    echo ""
    
    # Create repo using GitHub CLI
    gh repo create "$REPO_NAME" \
        --private \
        --description "Mean-reversion trading bot for Solana wrapped BTC tokens" \
        --source=. \
        --remote=origin \
        --push
    
    echo ""
    echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
    echo "✅ Repository created and pushed!"
    echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
    echo ""
    echo "View your repo:"
    gh repo view --web
    
else
    echo "⚠️  GitHub CLI not found"
    echo ""
    echo "Please install GitHub CLI:"
    echo "  macOS: brew install gh"
    echo "  Then run: gh auth login"
    echo ""
    echo "OR manually create repo:"
    echo "1. Go to https://github.com/new"
    echo "2. Name: $REPO_NAME"
    echo "3. Make it PRIVATE"
    echo "4. Don't initialize with README"
    echo "5. Then run:"
    echo ""
    echo "   git remote set-url origin https://github.com/YOUR_USERNAME/$REPO_NAME.git"
    echo "   git push -u origin master"
fi

