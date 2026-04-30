<script setup>
const model = defineModel({ type: String });

defineProps({
  value: {
    type: String,
    required: true,
  },
  name: {
    type: String,
    required: true,
  },
});
</script>

<template>
  <label class="app-radio">
    <input
      v-model="model"
      type="radio"
      class="app-radio__native"
      :name="name"
      :value="value"
    />
    <span class="app-radio__ring" aria-hidden="true">
      <span class="app-radio__dot" />
    </span>
    <span class="app-radio__text">
      <slot />
    </span>
  </label>
</template>

<style scoped>
.app-radio {
  position: relative;
  display: inline-flex;
  align-items: flex-start;
  gap: 8px;
  cursor: pointer;
  font-family: var(--font-display);
  font-size: 14px;
  font-weight: 500;
  color: var(--color-text-muted);
}

.app-radio__native {
  position: absolute;
  width: 1px;
  height: 1px;
  padding: 0;
  margin: -1px;
  overflow: hidden;
  clip: rect(0, 0, 0, 0);
  white-space: nowrap;
  border: 0;
}

.app-radio__ring {
  flex-shrink: 0;
  width: 20px;
  height: 20px;
  margin-top: 1px;
  box-sizing: border-box;
  border-radius: 50%;
  border: 2px solid var(--color-border-strong);
  background: var(--color-surface-elevated);
  display: flex;
  align-items: center;
  justify-content: center;
  transition: border-color 0.15s ease;
}

.app-radio__native:checked + .app-radio__ring {
  border-color: var(--color-btn-bg);
}

.app-radio__dot {
  width: 10px;
  height: 10px;
  border-radius: 50%;
  background: var(--color-btn-bg);
  opacity: 0;
  transform: scale(0.6);
  transition:
    opacity 0.15s ease,
    transform 0.15s ease;
}

.app-radio__native:checked + .app-radio__ring .app-radio__dot {
  opacity: 1;
  transform: scale(1);
}

.app-radio__text {
  line-height: 1.35;
}

@media (prefers-reduced-motion: reduce) {
  .app-radio__ring,
  .app-radio__dot {
    transition-duration: 0.01ms;
  }
}
</style>
