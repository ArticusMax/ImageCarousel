<script setup>
import AppImage from "@/components/AppImage.vue";

const props = defineProps({
  images: {
    type: Array,
    required: true,
    validator: (v) =>
      Array.isArray(v) &&
      v.every((item) => item && typeof item.url === "string"),
  },
  selectedEntries: {
    type: Array,
    default: () => [],
  },
  imageWidth: {
    type: Number,
    default: 400,
  },
  imageHeight: {
    type: Number,
    default: 280,
  },
});

defineEmits(["open", "toggle-select"]);

function isSelected(url) {
  return props.selectedEntries.some((e) => e.url === url);
}
</script>

<template>
  <section class="images-list" aria-label="All loaded images">
    <h2 class="images-list__heading">All images</h2>
    <p class="images-list__hint">
      Click a thumbnail to view large. Use the circle control to add or remove
      from selection.
    </p>

    <ul class="images-list__grid">
      <li
        v-for="(img, idx) in images"
        :key="`${img.id ?? 'id'}-${idx}-${img.url}`"
        class="images-list__cell"
      >
        <div class="images-list__tile">
          <button
            type="button"
            class="images-list__thumb"
            :aria-label="
              img.id
                ? `Photo ${img.id}. Opens fullscreen viewer.`
                : `Image ${idx + 1}. Opens fullscreen viewer.`
            "
            @click="$emit('open', idx)"
          >
            <AppImage
              variant="list"
              :src="img.url"
              :alt="img.id ? `Photo ${img.id}` : `Gallery image ${idx + 1}`"
              :width="imageWidth"
              :height="imageHeight"
            />
          </button>
          <button
            type="button"
            class="images-list__pick"
            :aria-label="
              isSelected(img.url) ? 'Remove from selection' : 'Add to selection'
            "
            :aria-pressed="isSelected(img.url)"
            @click.stop="$emit('toggle-select', { id: img.id, url: img.url })"
          >
            <span class="images-list__pick-ring" aria-hidden="true">
              <span v-if="isSelected(img.url)" class="images-list__pick-dot" />
            </span>
          </button>
        </div>
      </li>
    </ul>
  </section>
</template>

<style scoped>
.images-list {
  width: 100%;
  max-width: min(1200px, 100%);

  gap: 8px;
  display: flex;
  flex-direction: column;
}

.images-list__heading {
  font-size: 16px;
  font-weight: 600;
  font-family: var(--font-display);
  letter-spacing: 1px;
  text-transform: uppercase;
  color: var(--color-text-muted);
}

.images-list__hint {
  margin-bottom: 18px;
  font-size: 14px;
  font-weight: 500;
  color: var(--color-text-soft);
}

.images-list__grid {
  list-style: none;
  margin: 0;
  padding: 0;
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(min(100%, 140px), 1fr));
  gap: 12px;
}

@media (min-width: 480px) {
  .images-list__grid {
    grid-template-columns: repeat(auto-fill, minmax(160px, 1fr));
  }
}

@media (min-width: 900px) {
  .images-list__grid {
    grid-template-columns: repeat(auto-fill, minmax(180px, 1fr));
    gap: 14px;
  }
}

.images-list__cell {
  margin: 0;
}

.images-list__tile {
  position: relative;
}

.images-list__thumb {
  display: block;
  width: 100%;
  padding: 0;
  border: 2px solid var(--color-border);
  border-radius: var(--radius-md);
  overflow: hidden;
  cursor: pointer;
  background: var(--color-surface);
  transition:
    transform 0.2s ease,
    box-shadow 0.25s ease,
    border-color 0.2s ease;
}

.images-list__thumb:hover {
  transform: translateY(-3px);
  border-color: var(--color-border-strong);
  box-shadow: var(--shadow-ui);
}

.images-list__thumb:focus-visible {
  outline: 3px solid var(--color-focus);
  outline-offset: 3px;
}

.images-list__pick {
  position: absolute;
  top: 6px;
  right: 6px;
  z-index: 2;
  width: 32px;
  height: 32px;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 0;
  border: none;
  border-radius: 50%;
  cursor: pointer;
  background: rgba(43, 5, 8, 0.35);
  outline: 3px solid transparent;
  transition: outline-color 0.2s ease;
}

.images-list__pick:focus-visible {
  outline: 3px solid var(--color-focus);
  outline-offset: 2px;
}

.images-list__pick-ring {
  width: 18px;
  height: 18px;
  box-sizing: border-box;
  border: 2px solid #fff;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  filter: drop-shadow(0 1px 2px rgba(0, 0, 0, 0.65));
}

.images-list__pick-dot {
  width: 7px;
  height: 7px;
  border-radius: 50%;
  background: #fff;
}

@media (prefers-reduced-motion: reduce) {
  .images-list__thumb {
    transition-duration: 0.01ms !important;
  }

  .images-list__thumb:hover {
    transform: none;
  }
}
</style>
