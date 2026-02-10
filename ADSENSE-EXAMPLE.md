# Quick AdSense Integration Example

This is a practical example of how to add ads to your Doc Ops application.

## Step 1: Configure Environment Variables

Copy `.env.local.example` to `.env.local`:
```bash
cp .env.local.example .env.local
```

Edit `.env.local` with your actual AdSense IDs:
```bash
VITE_ADSENSE_CLIENT_ID=ca-pub-1234567890
VITE_ADSENSE_SLOT_HOME_TOP=1111111111
VITE_ADSENSE_SLOT_HOME_BOTTOM=2222222222
```

## Step 2: Add AdSense Script to index.html

```html
<!-- index.html -->
<!DOCTYPE html>
<html lang="en">
  <head>
    <meta charset="UTF-8">
    <link rel="icon" type="image/svg+xml" href="/vite.svg" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Doc Ops - PDF Tools</title>

    <!-- Add this AdSense script -->
    <script async src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-1234567890"
            crossorigin="anonymous"></script>
  </head>
  <body>
    <div id="app"></div>
    <script type="module" src="/src/main.js"></script>
  </body>
</html>
```

## Step 3: Use AdBanner Component (Examples)

### Example 1: Add Ads to Home Page

```vue
<!-- src/views/Home.vue -->
<template>
  <div class="home">
    <!-- Top Banner Ad -->
    <AdBanner
      :ad-slot="homeTopSlot"
      ad-format="horizontal"
      max-width="970px"
    />

    <div class="operations-grid">
      <router-link
        v-for="operation in operations"
        :key="operation.id"
        :to="operation.route"
        class="operation-card"
        :class="{ disabled: !operation.implemented }"
        @click.prevent="handleClick(operation)"
      >
        <div class="icon">{{ operation.icon }}</div>
        <h3>{{ operation.title }}</h3>
        <p>{{ operation.description }}</p>
        <span v-if="!operation.implemented" class="badge">Coming Soon</span>
        <span v-else class="badge active">Available</span>
      </router-link>
    </div>

    <!-- Bottom Banner Ad -->
    <AdBanner
      :ad-slot="homeBottomSlot"
      ad-format="horizontal"
      max-width="970px"
    />
  </div>
</template>

<script setup>
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import AdBanner from '../components/AdBanner.vue'

const router = useRouter()

// Ad slot IDs from environment variables
const homeTopSlot = import.meta.env.VITE_ADSENSE_SLOT_HOME_TOP
const homeBottomSlot = import.meta.env.VITE_ADSENSE_SLOT_HOME_BOTTOM

const operations = ref([
  // ... your operations
])

const handleClick = (operation) => {
  if (operation.implemented) {
    router.push(operation.route)
  }
}
</script>
```

### Example 2: Add Sidebar Ad to Tool Pages

```vue
<!-- src/components/ImageToPdf.vue -->
<template>
  <div class="image-to-pdf-layout">
    <!-- Main tool interface -->
    <div class="image-to-pdf-main">
      <div class="image-to-pdf-wrapper">
        <div class="image-to-pdf">
          <h2>Images to PDF Converter</h2>
          <!-- ... your existing tool content ... -->
        </div>
      </div>
    </div>

    <!-- Sidebar with ad -->
    <aside class="tool-sidebar">
      <AdBanner
        :ad-slot="sidebarSlot"
        ad-format="vertical"
        max-width="300px"
      />
    </aside>
  </div>
</template>

<script setup>
// ... your existing imports and code ...
import AdBanner from './AdBanner.vue'

const sidebarSlot = import.meta.env.VITE_ADSENSE_SLOT_TOOL_SIDEBAR

// ... rest of your component code ...
</script>

<style scoped>
.image-to-pdf-layout {
  display: flex;
  gap: 2rem;
  max-width: 1400px;
  margin: 0 auto;
  padding: 2rem 1rem;
}

.image-to-pdf-main {
  flex: 1;
  min-width: 0;
}

.tool-sidebar {
  width: 300px;
  flex-shrink: 0;
}

/* Hide sidebar on mobile */
@media (max-width: 1024px) {
  .image-to-pdf-layout {
    flex-direction: column;
  }

  .tool-sidebar {
    width: 100%;
  }
}
</style>
```

### Example 3: Add Ad Between Content

```vue
<!-- Example: In Home.vue - Ad between operation cards -->
<template>
  <div class="home">
    <div class="operations-grid">
      <!-- First 3 operations -->
      <router-link
        v-for="operation in operations.slice(0, 3)"
        :key="operation.id"
        :to="operation.route"
        class="operation-card"
      >
        <!-- ... card content ... -->
      </router-link>

      <!-- Ad in the grid -->
      <div class="grid-ad-slot">
        <AdBanner
          :ad-slot="gridSlot"
          ad-format="rectangle"
          width="300px"
          height="250px"
        />
      </div>

      <!-- Remaining operations -->
      <router-link
        v-for="operation in operations.slice(3)"
        :key="operation.id"
        :to="operation.route"
        class="operation-card"
      >
        <!-- ... card content ... -->
      </router-link>
    </div>
  </div>
</template>

<script setup>
import AdBanner from '../components/AdBanner.vue'

const gridSlot = import.meta.env.VITE_ADSENSE_SLOT_HOME_GRID
</script>

<style scoped>
.operations-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));
  gap: 1.5rem;
}

.grid-ad-slot {
  display: flex;
  align-items: center;
  justify-content: center;
  min-height: 250px;
}
</style>
```

## Step 4: Configure in Vercel

When deploying to Vercel:

1. Go to Vercel Dashboard
2. Select your project
3. Go to Settings → Environment Variables
4. Add each variable:
   - `VITE_ADSENSE_CLIENT_ID` = `ca-pub-1234567890`
   - `VITE_ADSENSE_SLOT_HOME_TOP` = `1111111111`
   - etc.

5. Redeploy your project

## Ad Format Options

```vue
<!-- Horizontal Banner (728x90 or responsive) -->
<AdBanner
  ad-slot="xxx"
  ad-format="horizontal"
  max-width="970px"
/>

<!-- Rectangle (300x250) -->
<AdBanner
  ad-slot="xxx"
  ad-format="rectangle"
  width="300px"
  height="250px"
/>

<!-- Vertical Banner (160x600 or 300x600) -->
<AdBanner
  ad-slot="xxx"
  ad-format="vertical"
  max-width="300px"
/>

<!-- Responsive (auto-sizing) -->
<AdBanner
  ad-slot="xxx"
  ad-format="auto"
  full-width="true"
/>
```

## Best Practices

### ✅ Good Ad Placement
```
Home Page:
- Top banner (after header)
- Bottom banner (after content)

Tool Pages:
- Sidebar (desktop only)
- Bottom (after results)

Results Pages:
- Between results
- After download button
```

### ❌ Avoid
```
- Before tool interface
- Over tool controls
- Pop-ups or interstitials
- Auto-play video ads
- More than 3 ads per page
```

## Testing Ads Locally

AdSense ads won't show on `localhost`. To test:

1. **Use AdSense Test Ads:**
   ```html
   <!-- Add data-adtest="on" for testing -->
   <ins class="adsbygoogle"
        data-adtest="on"
        data-ad-client="ca-pub-xxx">
   </ins>
   ```

2. **Deploy to Vercel Preview:**
   ```bash
   vercel
   # Test on the preview URL
   ```

3. **Check Console for Errors:**
   - Open DevTools (F12)
   - Check Console tab for AdSense errors

## Troubleshooting

### Ads Not Showing?

1. **Check AdSense approval status**
   - Go to AdSense dashboard
   - Ensure site is approved

2. **Check domain restrictions**
   - AdSense → Sites → Settings
   - Add your Vercel domain

3. **Check console errors**
   - F12 → Console
   - Look for AdSense errors

4. **Wait for ads to fill**
   - Can take 24-48 hours for new sites
   - Low traffic = fewer ads served

### Environment Variables Not Working?

```bash
# Make sure you prefix with VITE_
VITE_ADSENSE_CLIENT_ID=xxx  ✅
ADSENSE_CLIENT_ID=xxx        ❌

# Restart dev server after changing .env.local
npm run dev
```

## Expected Revenue

Typical CPM (cost per 1000 impressions) for document tools:
- **Display Ads:** $1-5 CPM
- **US Traffic:** Higher CPM ($3-8)
- **International:** Lower CPM ($0.50-2)

Example with 10,000 monthly visitors:
- 10,000 visitors × 3 pages/visit = 30,000 page views
- 30,000 × 2 ads/page = 60,000 ad impressions
- 60,000 × $3 CPM = **$180/month**

Note: Actual revenue varies widely based on:
- Traffic geography
- User engagement
- Ad placement
- Click-through rate
- Time of year (higher in Q4)

## Next Steps

1. ✅ Apply for AdSense (if not already approved)
2. ✅ Add AdSense script to index.html
3. ✅ Import AdBanner component
4. ✅ Add ads to 2-3 strategic locations
5. ✅ Test on Vercel preview
6. ✅ Monitor performance in AdSense dashboard
7. ✅ Optimize placements based on data

For complete details, see [ADS-INTEGRATION.md](ADS-INTEGRATION.md)
