<template>
  <header class="app-header">
    <router-link to="/" class="app-header__brand">
      <span class="app-header__brand-text">IMAGE CAROUSEL</span>
    </router-link>
    <p class="app-header__tagline">
      Photos from
      <a href="https://picsum.photos" target="_blank" rel="noopener noreferrer">
        picsum.photos
      </a>
    </p>
  </header>
</template>

<style scoped>
.app-header {
  position: relative;
  z-index: 2;
  width: 100%;
  padding: 20px 16px 12px;
  gap: 8px;
  display: flex;
  align-items: center;
  flex-direction: column;
  justify-content: center;
  background: transparent;
}

.app-header__brand {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  padding: 14px 24px 12px;
  text-decoration: none;
  color: var(--color-text);
  background-color: var(--color-silhouette);
  border-radius: var(--radius-lg);
  box-shadow: var(--shadow-soft);
  transition:
    transform 0.2s ease,
    box-shadow 0.2s ease;
}

.app-header__brand:hover {
  transform: translateY(-2px);
  box-shadow: var(--shadow-ui);
}

.app-header__brand:focus-visible {
  outline: 3px solid var(--color-focus);
  outline-offset: 4px;
}

.app-header__brand-text {
  font-family: var(--font-display);
  font-weight: 700;
  font-size: clamp(22px, 3.8vw, 32px);
  line-height: 1.05;
  letter-spacing: 1px;
  text-transform: uppercase;
  text-align: center;
}

@media (prefers-reduced-motion: reduce) {
  .app-header__brand {
    transition-duration: 0.01ms;
  }

  .app-header__brand:hover {
    transform: none;
  }
}

.app-header__tagline {
  margin: 0;
  text-align: center;
  font-size: 12px;
  font-weight: 500;
  color: var(--color-text-muted);
}

.app-header__tagline a {
  color: var(--color-link);
  text-decoration: none;
  transition: color 0.2s ease;
}

.app-header__tagline a:hover {
  color: var(--color-link-hover);
}
</style>
