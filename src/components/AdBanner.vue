<template>
  <div class="ad-container" v-if="shouldShowAd">
    <p class="ad-label">Advertisement</p>
    <ins class="adsbygoogle"
         :style="computedStyle"
         :data-ad-client="adClient"
         :data-ad-slot="adSlot"
         :data-ad-format="adFormat"
         :data-full-width-responsive="fullWidth"></ins>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'

const props = defineProps({
  adClient: {
    type: String,
    default: () => import.meta.env.VITE_ADSENSE_CLIENT_ID || ''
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
  width: {
    type: String,
    default: '100%'
  },
  height: {
    type: String,
    default: 'auto'
  },
  maxWidth: {
    type: String,
    default: '100%'
  }
})

const shouldShowAd = ref(true)
const adLoaded = ref(false)

const computedStyle = computed(() => ({
  display: 'block',
  width: props.width,
  height: props.height,
  maxWidth: props.maxWidth
}))

onMounted(() => {
  // Check if AdSense is configured
  if (!props.adClient) {
    console.warn('AdSense client ID not configured')
    shouldShowAd.value = false
    return
  }

  // Wait for page to load before initializing ads
  if (document.readyState === 'complete') {
    loadAd()
  } else {
    window.addEventListener('load', loadAd)
  }
})

const loadAd = () => {
  try {
    // Small delay to ensure better page performance
    setTimeout(() => {
      (window.adsbygoogle = window.adsbygoogle || []).push({})
      adLoaded.value = true
    }, 500)
  } catch (error) {
    console.error('AdSense error:', error)
    shouldShowAd.value = false
  }
}
</script>

<style scoped>
.ad-container {
  margin: 2rem auto;
  padding: 1rem;
  max-width: 100%;
  text-align: center;
  background: #f8f9fa;
  border-radius: 8px;
  min-height: 100px;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
}

.ad-label {
  font-size: 0.7rem;
  color: #999;
  margin: 0 0 0.75rem 0;
  text-transform: uppercase;
  letter-spacing: 1.5px;
  font-weight: 500;
}

/* Responsive adjustments */
@media (max-width: 768px) {
  .ad-container {
    padding: 0.75rem;
    margin: 1.5rem auto;
  }
}
</style>
