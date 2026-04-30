<script setup>
import AppImage from '@/components/AppImage.vue'

defineProps({
  slide: {
    type: Object,
    required: true,
  },
  selected: {
    type: Boolean,
    default: false,
  },
  eagerLoading: {
    type: Boolean,
    default: false,
  },
  imageWidth: {
    type: Number,
    default: 400,
  },
  imageHeight: {
    type: Number,
    default: 280,
  },
  reduceMotion: {
    type: Boolean,
    default: false,
  },
})

defineEmits(['open', 'toggle-select'])
</script>

<template>
  <div
    class="slide"
    :class="{ 'slide--reduce-motion': reduceMotion }"
  >
    <button
      type="button"
      class="slide__view"
      :aria-label="
        slide.id
          ? `Photo ${slide.id}. Opens fullscreen viewer.`
          : 'Carousel image. Opens fullscreen viewer.'
      "
      @click="$emit('open', slide.index)"
    >
      <AppImage
        variant="carousel"
        :src="slide.url"
        :alt="slide.id ? `Photo ${slide.id}` : 'Carousel item'"
        :width="imageWidth"
        :height="imageHeight"
        :loading="eagerLoading ? 'eager' : 'lazy'"
      />
    </button>
    <button
      type="button"
      class="slide__pick"
      :aria-label="
        selected ? 'Remove from selection' : 'Add to selection'
      "
      :aria-pressed="selected"
      @click.stop="$emit('toggle-select', slide)"
    >
      <span class="slide__pick-ring" aria-hidden="true">
        <span v-if="selected" class="slide__pick-dot" />
      </span>
    </button>
  </div>
</template>

<style scoped>
.slide {
  position: relative;
  flex: 0 1 auto;
  width: 100%;
  max-width: min(960px, 100%);
  min-width: 0;
  border-radius: var(--radius-md);
  overflow: hidden;
  background: var(--color-surface);
}

.slide__view {
  display: block;
  width: 100%;
  padding: 0;
  margin: 0;
  border: none;
  cursor: pointer;
  background: var(--color-surface);
  border-radius: var(--radius-md);
  outline: 3px solid transparent;
  transition:
    outline-color 0.2s ease,
    transform 0.3s cubic-bezier(0.4, 0, 0.2, 1);
}

.slide__view:hover :deep(.app-image__img) {
  transform: scale(1.03);
}

.slide--reduce-motion .slide__view:hover :deep(.app-image__img) {
  transform: none;
}

@media (prefers-reduced-motion: reduce) {
  .slide__view:hover :deep(.app-image__img) {
    transform: none;
  }
}

.slide__view :deep(.app-image__img) {
  transition: transform 0.35s cubic-bezier(0.4, 0, 0.2, 1);
}

.slide__view:focus-visible {
  outline-color: var(--color-focus);
}

.slide__pick {
  position: absolute;
  top: 8px;
  right: 8px;
  z-index: 2;
  width: 36px;
  height: 36px;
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

.slide__pick:focus-visible {
  outline-color: var(--color-focus);
}

.slide__pick-ring {
  width: 20px;
  height: 20px;
  box-sizing: border-box;
  border: 2px solid #fff;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  filter: drop-shadow(0 1px 2px rgba(0, 0, 0, 0.65));
}

.slide__pick-dot {
  width: 8px;
  height: 8px;
  border-radius: 50%;
  background: #fff;
}

.slide--reduce-motion .slide__view :deep(.app-image__img) {
  transition: none;
}

@media (prefers-reduced-motion: reduce) {
  .slide__view {
    transition-duration: 0.01ms !important;
  }

  .slide__view :deep(.app-image__img) {
    transition: none;
  }
}
</style>
