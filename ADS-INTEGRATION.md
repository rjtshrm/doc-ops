# Ads Integration Guide (Google AdSense)

This guide covers how to add Google AdSense to your Vue app and protect your ad revenue.

## Table of Contents
1. [Adding AdSense to Your App](#adding-adsense-to-your-app)
2. [Security Concerns & Solutions](#security-concerns--solutions)
3. [Best Practices](#best-practices)
4. [Alternative Monetization](#alternative-monetization)

---

## Adding AdSense to Your App

### Option 1: Manual Script Integration (Simplest)

#### Step 1: Get AdSense Approval
1. Sign up at [google.com/adsense](https://www.google.com/adsense)
2. Add your domain (e.g., doc-ops.vercel.app)
3. Wait for approval (can take 1-2 weeks)

#### Step 2: Add AdSense Script to index.html

```html
<!-- /index.html -->
<!DOCTYPE html>
<html lang="en">
  <head>
    <meta charset="UTF-8">
    <link rel="icon" type="image/svg+xml" href="/vite.svg" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Doc Ops - PDF Tools</title>

    <!-- Google AdSense -->
    <script async src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-XXXXXXXXXX"
            crossorigin="anonymous"></script>
  </head>
  <body>
    <div id="app"></div>
    <script type="module" src="/src/main.js"></script>
  </body>
</html>
```

**Replace `ca-pub-XXXXXXXXXX` with your actual AdSense publisher ID**

#### Step 3: Create Ad Component

```vue
<!-- /src/components/AdBanner.vue -->
<template>
  <div class="ad-container">
    <p class="ad-label">Advertisement</p>
    <ins class="adsbygoogle"
         :style="{ display: 'block', ...adStyle }"
         :data-ad-client="adClient"
         :data-ad-slot="adSlot"
         :data-ad-format="adFormat"
         :data-full-width-responsive="fullWidth"></ins>
  </div>
</template>

<script setup>
import { onMounted } from 'vue'

const props = defineProps({
  adClient: {
    type: String,
    required: true,
    default: 'ca-pub-XXXXXXXXXX' // Your publisher ID
  },
  adSlot: {
    type: String,
    required: true
  },
  adFormat: {
    type: String,
    default: 'auto'
  },
  fullWidth: {
    type: String,
    default: 'true'
  },
  adStyle: {
    type: Object,
    default: () => ({})
  }
})

onMounted(() => {
  try {
    (window.adsbygoogle = window.adsbygoogle || []).push({})
  } catch (e) {
    console.error('AdSense error:', e)
  }
})
</script>

<style scoped>
.ad-container {
  margin: 2rem auto;
  max-width: 100%;
  text-align: center;
}

.ad-label {
  font-size: 0.75rem;
  color: #999;
  margin-bottom: 0.5rem;
  text-transform: uppercase;
  letter-spacing: 1px;
}
</style>
```

#### Step 4: Use Ad Component in Your Pages

```vue
<!-- Example: In Home.vue -->
<template>
  <div class="home">
    <!-- Top Banner Ad -->
    <AdBanner
      ad-client="ca-pub-XXXXXXXXXX"
      ad-slot="1234567890"
      ad-format="horizontal"
    />

    <div class="operations-grid">
      <!-- Your operation cards -->
    </div>

    <!-- Bottom Banner Ad -->
    <AdBanner
      ad-client="ca-pub-XXXXXXXXXX"
      ad-slot="0987654321"
      ad-format="horizontal"
    />
  </div>
</template>

<script setup>
import AdBanner from '../components/AdBanner.vue'
</script>
```

### Option 2: Using Environment Variables (Better)

#### Step 1: Create .env file

```bash
# .env.local (NOT committed to git)
VITE_ADSENSE_CLIENT_ID=ca-pub-XXXXXXXXXX
VITE_ADSENSE_SLOT_HOME_TOP=1234567890
VITE_ADSENSE_SLOT_HOME_BOTTOM=0987654321
VITE_ADSENSE_SLOT_TOOLS_SIDEBAR=1122334455
```

**Important:** Add `.env.local` to `.gitignore` (already done)

#### Step 2: Configure in Vercel

In Vercel Dashboard → Your Project → Settings → Environment Variables:
- Key: `VITE_ADSENSE_CLIENT_ID`
- Value: `ca-pub-XXXXXXXXXX`

Repeat for all ad slots.

#### Step 3: Use in Component

```vue
<script setup>
import { onMounted } from 'vue'

const adClient = import.meta.env.VITE_ADSENSE_CLIENT_ID
const adSlot = import.meta.env.VITE_ADSENSE_SLOT_HOME_TOP

onMounted(() => {
  (window.adsbygoogle = window.adsbygoogle || []).push({})
})
</script>
```

---

## Security Concerns & Solutions

### ⚠️ The Hard Truth: Your AdSense ID WILL Be Visible

**What can people see in your minified code?**
```javascript
// Even after minification, these are visible:
const adClient = "ca-pub-1234567890"
const adSlot = "9876543210"
```

**What could happen?**
1. ❌ People can copy your site and remove ads (lost revenue)
2. ❌ People can replace your ad IDs with theirs (ad theft)
3. ❌ People can see your publisher ID

### ✅ What You CAN Protect

#### 1. Domain Restrictions (Most Important)

**In AdSense Settings:**
- Go to AdSense → Sites → Your Site → Site Settings
- Enable "Only allow ads on specific domains"
- Add only YOUR domain: `doc-ops.vercel.app`

**Result:**
- Ads won't show on cloned sites with different domains
- Even if someone copies your code with your ad ID, ads won't display on their domain
- **This is your main protection**

#### 2. Ad Units with Referrer Checks

Google automatically checks:
- Domain where ad is served
- Referrer headers
- User behavior patterns

**Result:** Invalid traffic gets filtered out automatically.

#### 3. Backend Verification (Advanced)

For critical monetization, add a backend:

```javascript
// Backend API (Vercel Serverless Function)
// /api/get-ad-config.js

export default function handler(req, res) {
  // Check if request is from your domain
  const referer = req.headers.referer

  if (!referer || !referer.includes('doc-ops.vercel.app')) {
    return res.status(403).json({ error: 'Unauthorized' })
  }

  // Return ad configuration
  res.status(200).json({
    adClient: process.env.ADSENSE_CLIENT_ID,
    adSlots: {
      homeTop: process.env.ADSENSE_SLOT_HOME_TOP,
      homeBottom: process.env.ADSENSE_SLOT_HOME_BOTTOM
    }
  })
}
```

```vue
<!-- Frontend: Fetch ad config from backend -->
<script setup>
import { ref, onMounted } from 'vue'

const adConfig = ref(null)

onMounted(async () => {
  try {
    const response = await fetch('/api/get-ad-config')
    adConfig.value = await response.json()
    // Now use adConfig.value.adClient etc.
    (window.adsbygoogle = window.adsbygoogle || []).push({})
  } catch (error) {
    console.error('Failed to load ad config:', error)
  }
})
</script>
```

**Pros:**
- Ad IDs not visible in source code
- Harder to steal/clone

**Cons:**
- Requires backend (no longer fully client-side)
- Adds complexity
- Can still be reverse-engineered by inspecting network requests

#### 4. Code Obfuscation (Minimal Protection)

Install obfuscator:
```bash
npm install --save-dev javascript-obfuscator
```

Configure Vite:
```javascript
// vite.config.js
import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import obfuscator from 'javascript-obfuscator'

export default defineConfig({
  plugins: [vue()],
  build: {
    rollupOptions: {
      output: {
        plugins: [
          {
            name: 'obfuscate',
            renderChunk(code) {
              return obfuscator.obfuscate(code, {
                compact: true,
                controlFlowFlattening: true,
                deadCodeInjection: true,
                stringArray: true,
                stringArrayThreshold: 0.75
              }).getObfuscatedCode()
            }
          }
        ]
      }
    }
  }
})
```

**Reality Check:** This only makes it HARDER, not impossible. Adds ~30% to bundle size and can break things.

---

## Best Practices

### 1. Strategic Ad Placement

```vue
<!-- Good placement examples -->

<!-- Home page - top banner -->
<AdBanner
  ad-slot="xxxx"
  ad-format="horizontal"
  :ad-style="{ maxWidth: '970px', margin: '0 auto' }"
/>

<!-- Between operations (less intrusive) -->
<div class="operations-grid">
  <OperationCard v-for="(op, i) in operations.slice(0, 3)" />

  <!-- Ad after 3 cards -->
  <div class="grid-ad">
    <AdBanner ad-slot="yyyy" ad-format="rectangle" />
  </div>

  <OperationCard v-for="op in operations.slice(3)" />
</div>

<!-- Sidebar on tool pages -->
<div class="tool-layout">
  <div class="tool-main">
    <!-- Tool interface -->
  </div>
  <aside class="tool-sidebar">
    <AdBanner ad-slot="zzzz" ad-format="vertical" />
  </aside>
</div>
```

### 2. User Experience First

**Don't:**
- ❌ Put ads before users can use tools
- ❌ Use pop-ups or interstitials
- ❌ Cover tool interfaces
- ❌ Auto-play video ads

**Do:**
- ✅ Place ads in natural breaks
- ✅ Use "Advertisement" labels
- ✅ Ensure ads are responsive
- ✅ Test on mobile devices
- ✅ Monitor ad performance vs user retention

### 3. Loading Performance

```vue
<script setup>
import { onMounted, ref } from 'vue'

const adLoaded = ref(false)

onMounted(() => {
  // Delay ad loading until page is interactive
  if (document.readyState === 'complete') {
    loadAds()
  } else {
    window.addEventListener('load', loadAds)
  }
})

function loadAds() {
  setTimeout(() => {
    (window.adsbygoogle = window.adsbygoogle || []).push({})
    adLoaded.value = true
  }, 1000) // Load ads 1 second after page load
}
</script>
```

### 4. Ad Blocker Detection (Optional)

```vue
<template>
  <div class="ad-container">
    <ins class="adsbygoogle" v-if="!adBlockDetected"></ins>
    <div v-else class="ad-blocker-message">
      <p>👋 We noticed you're using an ad blocker</p>
      <p>Ads help us keep this tool free. Please consider supporting us!</p>
      <button @click="showSupportOptions">Other ways to support</button>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'

const adBlockDetected = ref(false)

onMounted(() => {
  // Simple ad blocker detection
  const testAd = document.createElement('div')
  testAd.innerHTML = '&nbsp;'
  testAd.className = 'adsbox'
  document.body.appendChild(testAd)

  setTimeout(() => {
    adBlockDetected.value = testAd.offsetHeight === 0
    document.body.removeChild(testAd)
  }, 100)
})
</script>
```

---

## Alternative Monetization (If AdSense Isn't Enough)

### 1. Premium Features
```javascript
// Offer paid features:
- Remove ads (subscription)
- Batch processing
- Cloud storage integration
- Priority processing
- API access
```

### 2. Sponsorships
- Partner with PDF software companies
- Display sponsored tool recommendations
- Affiliate links to related services

### 3. Donations
```vue
<!-- Add "Buy me a coffee" button -->
<a href="https://www.buymeacoffee.com/yourusername" target="_blank">
  <button class="donate-btn">☕ Support This Project</button>
</a>
```

### 4. White-Label Licensing
- Sell customized versions to businesses
- Remove ads for B2B customers
- API access for enterprises

---

## Reality Check: Can You Prevent Code Copying?

### What you CANNOT prevent:
- ❌ Viewing your ad implementation
- ❌ Copying your site structure
- ❌ Removing ads from cloned versions
- ❌ Reverse engineering your code

### What you CAN do:
- ✅ Restrict ads to your domain (most effective)
- ✅ Use DMCA takedowns for blatant copies
- ✅ Build brand recognition (users prefer original)
- ✅ Continuously improve your site (stay ahead)
- ✅ SEO optimization (rank higher than copies)
- ✅ Add backend services (harder to clone)

### The Business Model Truth

**Your protection comes from:**
1. **Domain restrictions** - Ads only work on YOUR domain
2. **First-mover advantage** - You have the original domain, SEO, reputation
3. **Continuous improvement** - Stay ahead of copycats
4. **Brand trust** - Users prefer known/trusted sources
5. **SEO ranking** - You'll rank higher than copies

**Example:**
- Someone copies your site → Ads don't show on their domain
- Even if they get their own AdSense → They start from zero (no traffic, no SEO)
- Your site already has reputation, backlinks, search rankings
- **You win by being the established player**

---

## Sample AdSense Integration Plan

### Phase 1: Initial Setup (Week 1)
```bash
✓ Apply for AdSense
✓ Add AdSense script to index.html
✓ Create AdBanner component
✓ Test with AdSense test ads
```

### Phase 2: Strategic Placement (Week 2)
```bash
✓ Add banner ad on home page
✓ Add sidebar ads on tool pages
✓ Add footer ad on results pages
✓ Monitor user experience
```

### Phase 3: Optimization (Week 3-4)
```bash
✓ Test different ad formats
✓ Monitor click-through rates
✓ A/B test ad placements
✓ Optimize for mobile
```

### Phase 4: Protection (Week 4)
```bash
✓ Enable domain restrictions in AdSense
✓ Add DMCA protection notice
✓ Set up Google Alerts for site copying
✓ Monitor ad performance
```

---

## Sample Environment Variables Setup

```bash
# .env.local
VITE_ADSENSE_CLIENT_ID=ca-pub-1234567890
VITE_ADSENSE_SLOT_HOME_TOP=1111111111
VITE_ADSENSE_SLOT_HOME_BOTTOM=2222222222
VITE_ADSENSE_SLOT_TOOL_SIDEBAR=3333333333
VITE_ADSENSE_SLOT_TOOL_BOTTOM=4444444444
```

```bash
# In Vercel Dashboard, add these as Environment Variables
# This keeps them out of your git repository
```

---

## Summary

### ✅ Recommended Approach:
1. Use **domain restrictions** in AdSense (main protection)
2. Store ad IDs in **environment variables** (cleaner code)
3. Use **minification** (comes free with Vite build)
4. Focus on **user experience** over aggressive monetization
5. Build **brand reputation** as your real protection

### ❌ Don't Waste Time On:
1. Heavy obfuscation (breaks code, minimal benefit)
2. Complex anti-copy scripts (easily bypassed)
3. Worrying about code visibility (unavoidable)

### 💡 Remember:
**Your real protection is domain restrictions + being the original/trusted source.**

The fact that your code is visible is NOT the main issue. Even big companies like Spotify, Netflix web players have visible JavaScript - they protect their backend/APIs, not frontend code.

For AdSense: **Domain restrictions alone provide 95% of protection you need.**

---

**Questions or need help implementing ads?**
- AdSense Help: https://support.google.com/adsense
- AdSense Policies: https://support.google.com/adsense/answer/48182
- Vue + AdSense: https://developers.google.com/ad-manager/pal/vue
