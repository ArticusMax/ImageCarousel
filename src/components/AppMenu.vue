<script setup>
import { ref, computed, onMounted, onBeforeUnmount, useId } from "vue";

import FilterIcon from "@/components/icons/FilterIcon.vue";
import ChevronIcon from "@/components/icons/ChevronIcon.vue";

const model = defineModel({
  type: String,
  default: "carousel",
});

const OPTIONS = [
  { value: "carousel", label: "Carousel" },
  { value: "list", label: "List" },
];

const open = ref(false);
const rootRef = ref(null);
const listboxId = useId();

const triggerLabel = computed(() => {
  const hit = OPTIONS.find((o) => o.value === model.value);
  return hit?.label ?? "Select View";
});

const emit = defineEmits(["open-filters"]);

function toggle() {
  open.value = !open.value;
}

function choose(value) {
  model.value = value;
  open.value = false;
}

function onDocPointerDown(e) {
  if (!open.value || !rootRef.value) return;
  if (!rootRef.value.contains(e.target)) open.value = false;
}

onMounted(() =>
  document.addEventListener("pointerdown", onDocPointerDown, true),
);
onBeforeUnmount(() =>
  document.removeEventListener("pointerdown", onDocPointerDown, true),
);
</script>

<template>
  <nav ref="rootRef" class="app-menu" aria-label="Gallery view">
    <span id="app-menu-label" class="app-menu__legend">Select View</span>

    <div class="app-menu__control">
      <button
        type="button"
        class="app-menu__trigger"
        :aria-expanded="open"
        aria-haspopup="listbox"
        :aria-controls="listboxId"
        aria-labelledby="app-menu-label"
        @click.stop="toggle"
      >
        <span class="app-menu__trigger-text">{{ triggerLabel }}</span>
        <ChevronIcon class="app-menu__trigger-chevron" aria-hidden="true" />
      </button>

      <ul
        v-show="open"
        :id="listboxId"
        class="app-menu__list"
        role="listbox"
        aria-labelledby="app-menu-label"
        @click.stop
      >
        <li
          v-for="opt in OPTIONS"
          :key="opt.value"
          role="option"
          class="app-menu__option"
          :aria-selected="model === opt.value"
          @click="choose(opt.value)"
        >
          {{ opt.label }}
        </li>
      </ul>
    </div>

    <button
      type="button"
      class="app-menu__filter"
      aria-label="Image settings"
      @click="emit('open-filters')"
    >
      <FilterIcon class="app-menu__filter-svg" aria-hidden="true" />
    </button>
  </nav>
</template>

<style scoped>
.app-menu {
  gap: 10px 16px;
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: center;
}

.app-menu__legend {
  font-size: 12px;
  font-weight: 600;
  letter-spacing: 2px;
  text-transform: uppercase;
  color: var(--color-text-soft);
}

.app-menu__control {
  position: relative;
}

.app-menu__filter {
  flex-shrink: 0;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 44px;
  height: 44px;
  padding: 0;
  color: var(--color-btn-text);
  cursor: pointer;
  background: var(--color-btn-bg);
  border: none;
  border-radius: var(--radius-pill);
  box-shadow: var(--shadow-soft);
  transition:
    background 0.25s ease,
    transform 0.2s ease,
    box-shadow 0.25s ease,
    color 0.2s ease;
}

.app-menu__filter:hover {
  color: var(--color-btn-text);
  background: var(--color-focus);
  transform: translateY(-2px);
  box-shadow: var(--shadow-ui);
}

.app-menu__filter:focus-visible {
  outline: 3px solid var(--color-focus);
  outline-offset: 3px;
}

.app-menu__filter-svg {
  width: 22px;
  height: 22px;
}

.app-menu__filter-svg :deep(svg) {
  width: 100%;
  height: 100%;
  stroke-width: 2;
  stroke: currentColor;
}

.app-menu__trigger {
  width: 132px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  min-height: 44px;
  padding: 0 16px 0 18px;
  font-family: var(--font-display);
  color: var(--color-btn-text);
  background: var(--color-btn-bg);
  border: none;
  border-radius: var(--radius-pill);
  cursor: pointer;
  box-shadow: var(--shadow-soft);
  transition:
    background 0.25s ease,
    transform 0.2s ease,
    box-shadow 0.25s ease;
}

.app-menu__trigger:hover {
  background: var(--color-focus);
  transform: translateY(-2px);
  box-shadow: var(--shadow-ui);
}

.app-menu__trigger:focus-visible {
  outline: 3px solid var(--color-focus);
  outline-offset: 3px;
}

.app-menu__trigger-text {
  font-size: 14px;
  font-weight: 600;
  letter-spacing: 1px;
}

.app-menu__trigger-chevron {
  display: block;
  flex-shrink: 0;
  color: var(--color-btn-text);
}

.app-menu__trigger-chevron :deep(svg) {
  display: block;
  transition: transform 0.25s ease;
}

.app-menu__trigger[aria-expanded="true"] .app-menu__trigger-chevron :deep(svg) {
  transform: rotate(180deg);
}

.app-menu__list {
  position: absolute;
  top: calc(100% + 10px);
  left: 50%;
  transform: translateX(-50%);
  min-width: 100%;
  margin: 0;
  padding: 8px;
  list-style: none;
  z-index: 20;
  border-radius: var(--radius-md);
  border: 2px solid var(--color-border);
  background: var(--color-surface);
  box-shadow: var(--shadow-ui);
}

.app-menu__option {
  padding: 9px 16px;
  margin: 3px 0;
  border-radius: var(--radius-sm);
  font-size: 14px;
  font-weight: 600;
  font-family: var(--font-display);
  color: var(--color-text-muted);
  cursor: pointer;
  transition:
    background 0.18s ease,
    color 0.18s ease;
}

.app-menu__option:hover,
.app-menu__option:focus-visible {
  background: var(--color-surface-elevated);
  color: var(--color-text);
}

.app-menu__option[aria-selected="true"] {
  background: var(--color-bg-highlight);
  color: var(--color-text);
}

@media (prefers-reduced-motion: reduce) {
  .app-menu__trigger,
  .app-menu__trigger-chevron :deep(svg),
  .app-menu__filter,
  .app-menu__option {
    transition-duration: 0.01ms !important;
  }

  .app-menu__filter:hover,
  .app-menu__trigger:hover {
    transform: none;
  }
}
</style>
