<script setup>
import ChevronIcon from "@/components/icons/ChevronIcon.vue";

defineProps({
  direction: {
    type: String,
    required: true,
    validator: (v) => v === "prev" || v === "next",
  },
  disabled: {
    type: Boolean,
    default: false,
  },
  label: {
    type: String,
    required: true,
  },
});

defineEmits(["click"]);
</script>

<template>
  <button
    type="button"
    :class="[
      'carousel-nav-btn',
      direction === 'next' && 'carousel-nav-btn--next',
    ]"
    :aria-label="label"
    :disabled="disabled"
    @click="$emit('click')"
  >
    <ChevronIcon />
  </button>
</template>

<style scoped>
.carousel-nav-btn {
  height: 40px;
  min-width: 40px;
  display: flex;
  flex-shrink: 0;
  align-items: center;
  justify-content: center;
  font-family: var(--font-display);
  color: var(--color-btn-text);
  background: var(--color-btn-bg);
  border: none;
  border-radius: var(--radius-pill);
  cursor: pointer;
  transition:
    background 0.25s ease,
    transform 0.2s ease,
    box-shadow 0.25s ease;
  box-shadow: var(--shadow-soft);
}

.carousel-nav-btn svg {
  transform: rotate(90deg);
}

.carousel-nav-btn--next svg {
  transform: rotate(-90deg);
}

.carousel-nav-btn:hover:not(:disabled) {
  background: var(--color-focus);
  transform: translateY(-2px);
  box-shadow: var(--shadow-ui);
}

.carousel-nav-btn:focus-visible {
  outline: 3px solid var(--color-focus);
  outline-offset: 3px;
}

.carousel-nav-btn:disabled {
  opacity: 0.35;
  cursor: not-allowed;
}

@media (prefers-reduced-motion: reduce) {
  .carousel-nav-btn {
    transition-duration: 0.01ms !important;
  }

  .carousel-nav-btn:hover:not(:disabled) {
    transform: none;
  }
}

@media (max-width: 768px) {
  .carousel-nav-btn {
    min-width: 40px;
  }
}
</style>
