<script setup>
const checked = defineModel({ type: Boolean, default: false });

defineProps({
  disabled: {
    type: Boolean,
    default: false,
  },
});
</script>

<template>
  <label class="app-checkbox" :class="{ 'app-checkbox--disabled': disabled }">
    <input
      v-model="checked"
      type="checkbox"
      class="app-checkbox__native"
      :disabled="disabled"
    />
    <span class="app-checkbox__box" aria-hidden="true">
      <span class="app-checkbox__check" />
    </span>
    <span class="app-checkbox__text">
      <slot />
    </span>
  </label>
</template>

<style scoped>
.app-checkbox {
  position: relative;
  display: inline-flex;
  align-items: flex-start;
  gap: 10px;
  cursor: pointer;
  font-family: var(--font-display);
  font-size: 14px;
  font-weight: 500;
  color: var(--color-text-muted);
}

.app-checkbox--disabled {
  opacity: 0.45;
  cursor: not-allowed;
}

.app-checkbox__native {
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

.app-checkbox__box {
  flex-shrink: 0;
  width: 20px;
  height: 20px;
  margin-top: 1px;
  box-sizing: border-box;
  border-radius: 6px;
  border: 2px solid var(--color-border-strong);
  background: var(--color-surface-elevated);
  display: flex;
  align-items: center;
  justify-content: center;
  transition:
    border-color 0.15s ease,
    background 0.15s ease;
}

.app-checkbox__native:checked + .app-checkbox__box {
  border-color: var(--color-btn-bg);
  background: var(--color-btn-bg);
}

.app-checkbox__check {
  width: 5px;
  height: 9px;
  margin-bottom: 2px;
  border: solid var(--color-btn-text);
  border-width: 0 2px 2px 0;
  transform: rotate(45deg);
  opacity: 0;
  transition: opacity 0.15s ease;
}

.app-checkbox__native:checked + .app-checkbox__box .app-checkbox__check {
  opacity: 1;
}

.app-checkbox__text {
  line-height: 1.35;
}

@media (prefers-reduced-motion: reduce) {
  .app-checkbox__box,
  .app-checkbox__check {
    transition-duration: 0.01ms;
  }
}
</style>
