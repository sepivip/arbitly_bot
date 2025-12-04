# Netlify Build Fix

## Changes Made

1. **Added `.nvmrc`**: Pins Node version to 18.20.8
2. **Updated `netlify.toml`**: Simplified build command to `npm install`
3. **Added `.netlifyignore`**: Excludes unnecessary files from deployment
4. **Fixed config path resolution**: Better path handling for Netlify environment

## What Was Fixed

The build was likely failing because:
- Node version wasn't explicitly specified
- Build command might have been too complex
- Config file path resolution might fail in Netlify's environment

## Next Steps

1. **Commit and push these changes**:
   ```bash
   git add .nvmrc .netlifyignore netlify.toml package.json src/config/meanReversion.ts
   git commit -m "Fix Netlify build configuration"
   git push origin master
   ```

2. **Redeploy on Netlify**:
   - The site should auto-deploy from GitHub
   - Or trigger a new deploy manually in Netlify dashboard

3. **Check build logs**:
   - If it still fails, check the full build logs
   - Look for specific error messages after line 12

## If Build Still Fails

The most common issues are:

1. **Missing dependencies**: Ensure `package-lock.json` is committed
2. **Function bundling errors**: Check if imports resolve correctly
3. **Config file not found**: Verify `config/meanReversion.config.json` is committed
4. **TypeScript errors**: Check if there are any type errors

## Verify Files Are Committed

Make sure these are in git:
- `netlify.toml` ✅
- `netlify/functions/*.mts` ✅
- `public/index.html` ✅
- `config/meanReversion.config.json` ✅
- `package.json` ✅
- `package-lock.json` ✅

