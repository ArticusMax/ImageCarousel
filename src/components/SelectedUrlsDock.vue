<script setup>
import { ref } from "vue";

import XmarkIcon from "@/components/icons/XmarkIcon.vue";

defineProps({
  entries: {
    type: Array,
    required: true,
    validator: (v) =>
      Array.isArray(v) && v.every((e) => e && typeof e.url === "string"),
  },
});

const emit = defineEmits(["announce", "remove"]);

const collapsed = ref(false);

async function copyUrl(url) {
  try {
    if (navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(url);
    } else {
      const ta = document.createElement("textarea");
      ta.value = url;
      ta.setAttribute("readonly", "");
      ta.style.position = "fixed";
      ta.style.left = "-9999px";
      document.body.appendChild(ta);
      ta.select();
      document.execCommand("copy");
      document.body.removeChild(ta);
    }
    emit("announce", "Copied to clipboard.");
  } catch {
    emit("announce", "Copy failed.");
  }
}

function rowKey(entry, ix) {
  return `${entry.id ?? "id"}::${entry.url}::${ix}`;
}

function removeEntry(url) {
  emit("remove", url);
}
</script>

<template>
  <Teleport to="body">
    <aside
      class="selected-dock"
      :class="{ 'selected-dock--collapsed': collapsed }"
      aria-label="Selected images"
      :aria-expanded="!collapsed"
    >
      <template v-if="collapsed">
        <button
          type="button"
          class="selected-dock__pill"
          @click="collapsed = false"
        >
          Selected: {{ entries.length }}
        </button>
      </template>

      <template v-else>
        <div class="selected-dock__head">
          <h2 class="selected-dock__heading">Selected</h2>
          <button
            type="button"
            class="selected-dock__minimize"
            aria-label="Collapse selected panel"
            @click="collapsed = true"
          >
            <XmarkIcon class="selected-dock__minimize-svg" aria-hidden="true" />
          </button>
        </div>

        <ul v-if="entries.length" class="selected-dock__list">
          <li
            v-for="(entry, ix) in entries"
            :key="rowKey(entry, ix)"
            class="selected-dock__row"
          >
            <span class="selected-dock__num" aria-hidden="true">{{
              ix + 1
            }}</span>
            <img
              class="selected-dock__thumb"
              :src="entry.url"
              alt=""
              width="48"
              height="48"
              loading="lazy"
              decoding="async"
            />
            <button
              type="button"
              class="selected-dock__copy"
              @click="copyUrl(entry.url)"
            >
              Copy URL
            </button>
            <button
              type="button"
              class="selected-dock__remove"
              aria-label="Remove from selection"
              @click="removeEntry(entry.url)"
            >
              <XmarkIcon class="selected-dock__remove-svg" aria-hidden="true" />
            </button>
          </li>
        </ul>

        <p v-else class="selected-dock__empty">
          Select images from the gallery or open one in the viewer.
        </p>
      </template>
    </aside>
  </Teleport>
</template>

<style scoped>
.selected-dock {
  position: fixed;
  right: 16px;
  bottom: 16px;
  z-index: 500;
  border-radius: var(--radius-md);
  border: 2px solid var(--color-border);
  background: var(--color-surface);
  box-shadow: var(--shadow-ui);
}

.selected-dock:not(.selected-dock--collapsed) {
  width: min(100vw - 32px, 300px);
  max-height: min(52vh, 380px);
  overflow: auto;
  padding: 12px 14px;
}

.selected-dock--collapsed {
  width: max-content;
  max-width: calc(100vw - 32px);
  padding: 8px 10px;
}

.selected-dock__pill {
  display: block;
  width: 100%;
  margin: 0;
  padding: 8px 14px;
  cursor: pointer;
  font-family: var(--font-display);
  font-size: 13px;
  font-weight: 600;
  letter-spacing: 1px;
  text-transform: uppercase;
  color: white;
  background: transparent;
  border: none;
  border-radius: var(--radius-sm);
  box-shadow: var(--shadow-soft);
  text-align: center;
  white-space: nowrap;
}

.selected-dock__head {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 8px;
  margin-bottom: 10px;
}

.selected-dock__heading {
  margin: 0;
  padding-right: 4px;
  font-size: 13px;
  font-weight: 700;
  font-family: var(--font-display);
  letter-spacing: 1px;
  text-transform: uppercase;
  color: var(--color-text-muted);
}

.selected-dock__minimize {
  flex-shrink: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  width: 30px;
  height: 30px;
  padding: 0;
  margin: -4px -6px 0 0;
  cursor: pointer;
  color: var(--color-btn-text);
  background: var(--color-btn-bg);
  border: none;
  border-radius: var(--radius-sm);
  box-shadow: var(--shadow-soft);
  transition: background 0.2s ease;
}

.selected-dock__minimize:hover {
  background: var(--color-focus);
}

.selected-dock__minimize:focus-visible {
  outline: 3px solid var(--color-focus);
  outline-offset: 2px;
}

.selected-dock__minimize-svg :deep(svg) {
  display: block;
  width: 14px;
  height: 14px;
}

.selected-dock__list {
  list-style: none;
  margin: 0;
  padding: 0;
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.selected-dock__row {
  display: grid;
  grid-template-columns: 28px 48px minmax(0, 1fr) auto auto;
  align-items: center;
  gap: 8px;
  padding: 6px 0;
  border-bottom: 1px solid var(--color-border);
}

.selected-dock__row:last-child {
  border-bottom: none;
  padding-bottom: 0;
}

.selected-dock__num {
  font-size: 14px;
  font-weight: 700;
  font-family: var(--font-display);
  color: var(--color-text-soft);
  text-align: center;
}

.selected-dock__thumb {
  width: 48px;
  height: 48px;
  border-radius: var(--radius-sm);
  object-fit: cover;
  background: var(--color-silhouette);
}

.selected-dock__copy {
  min-width: 100px;
  cursor: pointer;
  padding: 6px 8px;
  font-family: var(--font-display);
  font-size: 12px;
  font-weight: 600;
  letter-spacing: 1px;
  text-transform: uppercase;
  color: var(--color-btn-text);
  background: var(--color-btn-bg);
  border: none;
  border-radius: var(--radius-sm);
  transition: background 0.2s ease;
}

.selected-dock__copy:hover {
  background: var(--color-focus);
}

.selected-dock__copy:focus-visible {
  outline: 3px solid var(--color-focus);
  outline-offset: 2px;
}

.selected-dock__remove {
  flex-shrink: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  width: 28px;
  height: 28px;
  padding: 0;
  cursor: pointer;
  color: var(--color-text-soft);
  background: transparent;
  border: 2px solid var(--color-border);
  border-radius: var(--radius-sm);
  transition:
    color 0.15s ease,
    background 0.15s ease,
    border-color 0.15s ease;
}

.selected-dock__remove-svg :deep(svg) {
  display: block;
  width: 10px;
  height: 10px;
}

.selected-dock__remove:hover {
  color: var(--color-btn-text);
  background: var(--color-focus);
  border-color: var(--color-focus);
}

.selected-dock__remove:focus-visible {
  outline: 3px solid var(--color-focus);
  outline-offset: 2px;
}

.selected-dock__empty {
  margin: 0;
  font-size: 13px;
  font-weight: 500;
  line-height: 1.4;
  color: var(--color-text-soft);
}

@media (prefers-reduced-motion: reduce) {
  .selected-dock__copy,
  .selected-dock__remove,
  .selected-dock__minimize {
    transition-duration: 0.01ms;
  }
}
</style>
