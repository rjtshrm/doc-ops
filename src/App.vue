<template>
  <div class="app">
    <header class="header">
      <div class="header-content">
        <router-link to="/" class="back-btn" v-if="$route.path !== '/'">
          <span class="back-icon">←</span>
          <span>Back to Home</span>
        </router-link>
        <div class="header-text">
          <h1>PrivatePDF</h1>
          <p>No file leaves your computer</p>
        </div>
      </div>
    </header>

    <main class="main">
      <router-view />
    </main>

    <footer class="footer">
      <div class="footer-content">
        <p class="made-with">
          Made with <span class="heart">❤️</span> by
          <a href="https://claude.ai" target="_blank" rel="noopener noreferrer" class="claude-link">
            Claude Code
          </a>
        </p>
        <p class="privacy-tagline">Built for privacy</p>
      </div>
    </footer>
  </div>
</template>

<script setup>
// No imports needed - router-link and router-view are global components
</script>

<style scoped>
.app {
  min-height: 100vh;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
}

.header {
  padding: 2rem;
  color: white;
}

.header-content {
  max-width: 1200px;
  margin: 0 auto;
  position: relative;
}

.back-btn {
  display: inline-flex;
  align-items: center;
  gap: 0.5rem;
  color: white;
  text-decoration: none;
  font-size: 1rem;
  font-weight: 500;
  padding: 0.5rem 1rem;
  border-radius: 8px;
  background: rgba(255, 255, 255, 0.1);
  transition: all 0.2s ease;
  margin-bottom: 1rem;
}

.back-btn:hover {
  background: rgba(255, 255, 255, 0.2);
  transform: translateX(-4px);
}

.back-icon {
  font-size: 1.5rem;
  line-height: 1;
}

.header-text {
  text-align: center;
}

.header h1 {
  font-size: 3rem;
  margin: 0;
  font-weight: 700;
}

.header p {
  font-size: 1.2rem;
  margin: 0.5rem 0 0 0;
  opacity: 0.9;
}

.main {
  max-width: 1200px;
  margin: 0 auto;
  padding: 2rem;
  padding-bottom: 4rem;
}

.footer {
  padding: 2rem;
  color: white;
  text-align: center;
}

.footer-content {
  max-width: 1200px;
  margin: 0 auto;
}

.made-with {
  font-size: 1rem;
  margin: 0 0 0.5rem 0;
  opacity: 0.9;
  font-weight: 400;
}

.privacy-tagline {
  font-size: 0.9rem;
  margin: 0;
  opacity: 0.8;
  font-weight: 300;
  font-style: italic;
}

.heart {
  display: inline-block;
  color: #ff6b6b;
  animation: heartbeat 1.5s ease-in-out infinite;
  font-size: 1.1rem;
}

@keyframes heartbeat {
  0%, 100% {
    transform: scale(1);
  }
  10% {
    transform: scale(1.1);
  }
  20% {
    transform: scale(1);
  }
}

.claude-link {
  color: white;
  font-weight: 600;
  text-decoration: none;
  position: relative;
  padding: 0 4px;
  transition: all 0.2s ease;
}

.claude-link::after {
  content: '';
  position: absolute;
  bottom: -2px;
  left: 0;
  width: 100%;
  height: 2px;
  background: white;
  transform: scaleX(0);
  transition: transform 0.2s ease;
}

.claude-link:hover {
  opacity: 1;
}

.claude-link:hover::after {
  transform: scaleX(1);
}
</style>
