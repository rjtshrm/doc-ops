# Deployment Guide - Vercel

This guide covers deploying Doc Ops to Vercel and understanding code visibility in browser-based applications.

## Quick Deploy to Vercel

### Option 1: Deploy via Vercel CLI (Recommended)

1. **Install Vercel CLI**
   ```bash
   npm install -g vercel
   ```

2. **Login to Vercel**
   ```bash
   vercel login
   ```

3. **Deploy from project directory**
   ```bash
   cd /path/to/doc-ops
   vercel
   ```

4. **Follow the prompts:**
   - Set up and deploy? **Y**
   - Which scope? Select your account
   - Link to existing project? **N**
   - What's your project's name? **doc-ops** (or your preferred name)
   - In which directory is your code located? **./**
   - Want to override the settings? **N**

5. **Deploy to production**
   ```bash
   vercel --prod
   ```

Your app will be live at: `https://your-project-name.vercel.app`

### Option 2: Deploy via GitHub Integration

1. **Push code to GitHub**
   ```bash
   git init
   git add .
   git commit -m "Initial commit"
   git branch -M main
   git remote add origin https://github.com/yourusername/doc-ops.git
   git push -u origin main
   ```

2. **Connect to Vercel**
   - Go to [vercel.com](https://vercel.com)
   - Click "Add New Project"
   - Import your GitHub repository
   - Vercel will auto-detect Vite configuration

3. **Configure build settings** (usually auto-detected):
   - **Framework Preset:** Vite
   - **Build Command:** `npm run build`
   - **Output Directory:** `dist`
   - **Install Command:** `npm install`

4. **Deploy**
   - Click "Deploy"
   - Wait for build to complete
   - Your app will be live!

### Option 3: Manual Deploy

1. **Build the project locally**
   ```bash
   npm run build
   ```

2. **Deploy the `dist` folder**
   ```bash
   vercel --prod dist
   ```

## Vercel Configuration

Create `vercel.json` in your project root for custom configuration:

```json
{
  "version": 2,
  "name": "doc-ops",
  "builds": [
    {
      "src": "package.json",
      "use": "@vercel/static-build",
      "config": {
        "distDir": "dist"
      }
    }
  ],
  "routes": [
    {
      "src": "/(.*)",
      "dest": "/index.html"
    }
  ]
}
```

This ensures proper SPA routing with Vue Router.

## Environment Variables

Since Doc Ops runs entirely client-side with no backend or API keys, you don't need any environment variables. All processing happens in the browser.

## Custom Domain Setup

1. Go to your project in Vercel Dashboard
2. Click on "Settings" → "Domains"
3. Add your custom domain
4. Follow DNS configuration instructions
5. Wait for SSL certificate to be issued (automatic)

---

## Code Visibility & Security Considerations

### Can Others See My JavaScript Code?

**Yes, absolutely.** Here's what you need to understand:

#### 1. **Client-Side Code is Always Visible**
- JavaScript runs in the browser, so it must be downloaded to the user's computer
- Anyone can view your code using browser DevTools (F12 → Sources tab)
- This is true for ALL websites and web applications
- Examples: Gmail, Facebook, Twitter - all have visible client-side code

#### 2. **What Minification Does**
When you run `npm run build`, Vite automatically:
- **Minifies** - Removes whitespace, comments, shortens variable names
- **Uglifies** - Makes code harder to read by humans
- **Tree-shakes** - Removes unused code
- **Bundles** - Combines files into fewer chunks

**Before minification:**
```javascript
function convertToImages() {
  const pagesToConvert = pageMode.value === 'all'
    ? Array.from({ length: totalPages.value }, (_, i) => i + 1)
    : parsedPages.value
  // ... readable code
}
```

**After minification:**
```javascript
function c(){const t=n.value==="all"?Array.from({length:o.value},(e,r)=>r+1):s.value;...}
```

#### 3. **What Minification DOES NOT Do**
- ❌ Does NOT make code invisible
- ❌ Does NOT prevent copying
- ❌ Does NOT encrypt the logic
- ❌ Does NOT protect algorithms

Anyone determined can:
- Use browser DevTools to read minified code
- Use beautifiers/formatters to make it readable again
- Copy and understand your logic

#### 4. **Why This is OKAY for Doc Ops**

**Your app is safe to deploy because:**

✅ **No Secrets to Hide**
- No API keys (everything is client-side)
- No backend credentials
- No database connections
- No authentication tokens
- No private algorithms

✅ **Open Source Value**
- You already licensed it as MIT (open source)
- The value is in the convenience and privacy, not hidden code
- Users WANT to verify the code for privacy assurance
- Being open builds trust

✅ **Business Model is NOT the Code**
- The value is the hosted service, not the code itself
- Users pay for convenience (no setup needed)
- Users pay for reliability and updates
- Similar to: WordPress, Ghost, Discourse (open source but hosted)

✅ **Client-Side Security is Different**
- There's nothing sensitive to protect
- All processing is local (privacy feature)
- No user data leaves the browser
- No server-side secrets

#### 5. **What You Should Protect (in other projects)**

Only protect these in client-side code:
- ❌ API keys → Use backend/serverless functions instead
- ❌ Secret algorithms → Implement on backend
- ❌ Authentication logic → Use backend + secure tokens
- ❌ Payment processing → Always use backend

#### 6. **How to Handle Code Visibility**

**Embrace it:**
```markdown
# In your README.md
## Open Source & Transparent
- All code is open source (MIT License)
- You can verify privacy claims by inspecting the code
- No hidden tracking or data collection
- Community contributions welcome
```

**Market it as a feature:**
- "Fully auditable code - verify our privacy claims yourself"
- "Open source for transparency"
- "No black box - see exactly what happens to your files"

## Performance Optimization for Production

After deployment, Vite automatically provides:

✅ **Code Splitting** - Lazy load routes
✅ **Asset Optimization** - Compress images, fonts
✅ **Minification** - Reduce file size
✅ **Gzip/Brotli** - Vercel serves compressed files
✅ **CDN** - Global edge network
✅ **HTTP/2** - Faster parallel downloads
✅ **Tree Shaking** - Remove unused code

## Monitoring Your Deployment

### Vercel Analytics (Optional)
```bash
npm install @vercel/analytics
```

Add to `main.js`:
```javascript
import { inject } from '@vercel/analytics'
inject()
```

This provides:
- Page views
- Performance metrics
- No personal data collection
- Privacy-friendly

## Rollback & Version Control

Vercel keeps all deployments:
- Every `git push` creates a new deployment
- Preview URLs for branches
- Instant rollback to previous versions
- Zero-downtime deployments

## Cost

**Vercel Free Tier includes:**
- Unlimited deployments
- 100GB bandwidth/month
- Serverless functions (not needed for Doc Ops)
- Custom domains
- SSL certificates
- Perfect for personal projects

**Pro tier ($20/month):**
- More bandwidth
- Analytics
- Team collaboration
- Priority support

For a document tool with client-side processing, **Free tier is sufficient** for most use cases.

## Summary

### Deployment Checklist
- [ ] Code pushed to GitHub (optional but recommended)
- [ ] Vercel account created
- [ ] Project imported to Vercel
- [ ] Build successful
- [ ] Custom domain configured (optional)
- [ ] Test all operations in production
- [ ] Share your URL!

### Security Checklist
- ✅ No API keys in client code
- ✅ No sensitive data in environment variables
- ✅ All processing happens client-side (privacy by design)
- ✅ Open source license added (MIT)
- ✅ Code visibility is expected and acceptable

### Bottom Line on Code Visibility

**Your JavaScript code WILL be visible** to anyone who wants to see it. This is:
1. **Normal** - True for all client-side web apps
2. **Unavoidable** - Cannot be prevented
3. **Not a problem** - Your app has no secrets to hide
4. **Actually good** - Builds trust with privacy-conscious users

**Minification makes it harder to read, but won't stop someone determined to understand it.**

**The value of your app is in:**
- Convenience (hosted, no setup)
- Reliability (always available)
- Privacy (no data collection)
- User experience (polished UI)
- Trust (open and auditable)

These are worth far more than hiding the code.

---

**Questions?**
- Vercel Docs: https://vercel.com/docs
- Vite Docs: https://vitejs.dev/guide/
- Vue Deployment: https://vuejs.org/guide/best-practices/production-deployment.html
