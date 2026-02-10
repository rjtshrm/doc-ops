# Domain Restrictions - Simple Explanation

## What Are Domain Restrictions?

Domain restrictions is a security setting in Google AdSense that controls **which websites** are allowed to display your ads.

Think of it like a **guest list at a party** - only the websites on your list can show your ads and earn you money.

## Visual Example

### Scenario: Someone Copies Your Site

```
┌─────────────────────────────────────────────────────────┐
│ Your Original Site                                       │
│ URL: doc-ops.vercel.app                                 │
│ AdSense ID: ca-pub-1234567890                           │
│                                                          │
│ Someone views browser source:                            │
│ <script src="adsbygoogle.js?client=ca-pub-1234567890">│
│                                                          │
│ They copy your ENTIRE code including ad IDs             │
└─────────────────────────────────────────────────────────┘
                            │
                            ├──────────────────┬─────────────────┐
                            ▼                  ▼                 ▼

┌──────────────────┐  ┌──────────────────┐  ┌──────────────────┐
│ Original Site    │  │ Copy #1          │  │ Copy #2          │
│                  │  │                  │  │                  │
│ doc-ops.        │  │ evil-copy.com    │  │ stolen-site.net  │
│ vercel.app      │  │                  │  │                  │
│                  │  │ (Your ad code)   │  │ (Your ad code)   │
└──────────────────┘  └──────────────────┘  └──────────────────┘
```

### WITHOUT Domain Restrictions ❌

```
User visits doc-ops.vercel.app
  ↓
  Ad loads: ca-pub-1234567890
  ↓
  Google checks: "Is this ID valid?" → YES ✓
  ↓
  Ad shows → You earn money ✓

User visits evil-copy.com
  ↓
  Ad loads: ca-pub-1234567890 (your ID!)
  ↓
  Google checks: "Is this ID valid?" → YES ✓
  ↓
  Ad shows → THEY earn money using YOUR ID! ✗
```

**Problem:** Anyone can copy your site and make money from YOUR ads!

### WITH Domain Restrictions ✅

```
┌─────────────────────────────────────────┐
│ Google AdSense Settings                 │
│                                         │
│ Publisher ID: ca-pub-1234567890        │
│ Domain Restrictions: ENABLED           │
│ Allowed domains:                       │
│   • doc-ops.vercel.app                 │
│                                         │
└─────────────────────────────────────────┘

User visits doc-ops.vercel.app
  ↓
  Ad loads: ca-pub-1234567890
  ↓
  Google checks: "Is this ID valid?" → YES ✓
  Google checks: "Is domain allowed?" → YES ✓
  ↓
  Ad shows → You earn money ✓

User visits evil-copy.com
  ↓
  Ad loads: ca-pub-1234567890 (your ID!)
  ↓
  Google checks: "Is this ID valid?" → YES ✓
  Google checks: "Is domain allowed?" → NO ✗
  ↓
  Ad BLOCKED → They earn $0! ✓
```

**Result:** Only YOUR domain can show ads. Copycats get nothing!

## How to Enable Domain Restrictions

### Step 1: Go to AdSense Dashboard

1. Login to [adsense.google.com](https://adsense.google.com)
2. Click on **"Sites"** in left menu
3. Find your site (doc-ops.vercel.app)
4. Click on it

### Step 2: Enable Site Authorization

```
Sites → Your Site → Settings → Site Authorization

Toggle: "Only show ads on specific domains" → ON

Add domains:
  • doc-ops.vercel.app
  • www.doc-ops.vercel.app (if using www)
  • your-custom-domain.com (if you add one later)
```

### Step 3: Save and Wait

- Save changes
- Wait 1-2 hours for changes to take effect
- Test on your domain (should work)
- Test on random domain (should NOT work)

## Real-World Example

### Popular Site: Grammarly

```javascript
// Visible in Grammarly's source code:
<script async src="adsbygoogle.js?client=ca-pub-GRAMMARLY-ID">

// Can you copy this and use it on your site?
// Technically YES, you can copy the code

// Will ads show on your site with their ID?
// NO! Because Grammarly has domain restrictions:
// - grammarly.com ✓
// - yoursite.com ✗
```

**This is why Grammarly isn't worried about their ad code being visible!**

## What Gets Protected

### Protected ✅
- Ad revenue (only your domain earns)
- Ad impressions (only counted for your domain)
- Click-through data (only from your users)
- Performance metrics

### Not Protected ❌
- Your source code (still visible)
- Ad placement strategy (people can see where you put ads)
- Ad unit IDs (visible in code)
- Publisher ID (visible in code)

**But it doesn't matter!** Because without domain approval, their site shows blank spaces where ads should be.

## Advanced: What Google Checks

When an ad tries to load, Google checks:

```javascript
// Pseudo-code of what Google does:
function shouldShowAd(adRequest) {
  const publisherId = adRequest.clientId        // ca-pub-1234567890
  const requestDomain = adRequest.referrerUrl   // evil-copy.com

  // Step 1: Is this a valid publisher ID?
  if (!isValidPublisher(publisherId)) {
    return false // Invalid ID
  }

  // Step 2: Does this publisher have domain restrictions?
  const restrictions = getPublisherRestrictions(publisherId)
  if (restrictions.enabled) {
    // Step 3: Is this domain on the allowed list?
    if (!restrictions.allowedDomains.includes(requestDomain)) {
      return false // Domain not allowed! ✗
    }
  }

  // Step 4: All checks passed
  return true // Show the ad ✓
}
```

## Common Questions

### Q: Can someone bypass domain restrictions?

**A: No.** The check happens on Google's servers, not in browser.

```
Browser (Their site) → "Show ad for ca-pub-XXX"
                  ↓
Google's Servers → "What domain is this request from?"
                  ↓
                  "evil-copy.com"
                  ↓
                  "Check allowed domains..."
                  ↓
                  "evil-copy.com NOT in list"
                  ↓
                  "REJECT" ✗
```

They can't fake this because:
- Check happens server-side
- Google sees actual domain from HTTP headers
- Headers can't be faked for ad requests

### Q: What if they copy my site to a subdomain?

**Example:** They host at `doc-ops.their-site.com`

**A: Still blocked!** You'd need to specifically allow:
- `doc-ops.vercel.app` (your domain)
- `doc-ops.their-site.com` (their copy)

If you only allow YOUR domain, their subdomain won't work.

### Q: Can they get their own AdSense account?

**A: Yes, but then:**
1. They need to apply (takes time)
2. They need to use THEIR ad ID (not yours)
3. They start from $0 revenue
4. They need to build traffic
5. Their site has no SEO ranking
6. Users prefer the original

**Your advantages:**
- Established domain
- SEO ranking
- User trust
- Backlinks
- First-mover advantage

### Q: Should I hide my publisher ID?

**A: No need!** With domain restrictions:
- Your ID being visible doesn't matter
- It's like your email address - public but protected
- Major sites like CNN, Forbes all have visible ad IDs

## Testing Domain Restrictions

### Test 1: On Your Domain (Should Work)

```bash
# Visit your site
https://doc-ops.vercel.app

# Open DevTools (F12) → Network tab
# Filter: "adsbygoogle"
# You should see ad requests with status 200 (success)
```

### Test 2: On Another Domain (Should Fail)

```bash
# Create a simple HTML file locally:
<!DOCTYPE html>
<html>
<head>
  <script async src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-YOUR-ID"></script>
</head>
<body>
  <ins class="adsbygoogle"
       style="display:block"
       data-ad-client="ca-pub-YOUR-ID"
       data-ad-slot="1234567890"></ins>
  <script>(adsbygoogle = window.adsbygoogle || []).push({});</script>
</body>
</html>

# Open this file in browser (file:///...)
# Ads should NOT show because domain is not approved
```

## Summary: Why This Protects You

### The Protection Chain:

```
1. Someone copies your code
   ↓
2. They deploy to their domain
   ↓
3. Visitor comes to their site
   ↓
4. Ad tries to load with YOUR ID
   ↓
5. Google checks domain restrictions
   ↓
6. Their domain ≠ Your allowed domain
   ↓
7. Ad BLOCKED
   ↓
8. They make $0
   ↓
9. Your revenue is safe! ✓
```

### What You Need to Remember:

1. ✅ **Enable domain restrictions** in AdSense (takes 2 minutes)
2. ✅ **Add only YOUR domains** to allowed list
3. ✅ **Don't worry about code visibility** - restriction protects you
4. ✅ **Focus on building traffic** - that's what matters

### The Bottom Line:

**Domain restrictions = Your ad revenue protection**

Without it: Anyone can steal your revenue
With it: Only your approved domains earn money

**It's like a lock on your front door** - even if people can see your house, only you have the key to get in and access the valuables!

## Checklist: Setting Up Protection

- [ ] Sign up for Google AdSense
- [ ] Get approved (wait 1-2 weeks)
- [ ] Deploy your site to Vercel
- [ ] Add your site in AdSense
- [ ] **Enable domain restrictions** ← CRITICAL
- [ ] Add only your domain(s)
- [ ] Test that ads show on your site
- [ ] Test that ads DON'T show elsewhere
- [ ] Celebrate - you're protected! 🎉

---

**Remember:** Code visibility is normal and expected. Domain restrictions are your actual protection!
