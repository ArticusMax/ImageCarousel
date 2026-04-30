<script setup>
import { computed, ref, watch } from 'vue'

import ImagePlaceholderIcon from '@/components/icons/ImagePlaceholderIcon.vue'

const props = defineProps({
  src: {
    type: String,
    required: true,
  },
  alt: {
    type: String,
    default: '',
  },
  variant: {
    type: String,
    default: 'carousel',
    validator: (v) => ['list', 'carousel', 'modal'].includes(v),
  },
  width: {
    type: Number,
    default: undefined,
  },
  height: {
    type: Number,
    default: undefined,
  },
  loading: {
    type: String,
    default: 'lazy',
    validator: (v) => ['lazy', 'eager'].includes(v),
  },
  decoding: {
    type: String,
    default: 'async',
  },
})

const loaded = ref(false)
const failed = ref(false)

const intrinsicW = computed(() => props.width ?? 400)
const intrinsicH = computed(() => props.height ?? 280)

const shellStyle = computed(() => {
  const w = intrinsicW.value
  const h = intrinsicH.value
  const ar = `${w} / ${h}`

  if (props.variant === 'list') {
    return { aspectRatio: ar }
  }

  if (props.variant === 'carousel') {
    return {
      aspectRatio: ar,
      width: `min(100%, calc(var(--carousel-max-h) * ${w} / ${h}))`,
      maxHeight: 'var(--carousel-max-h)',
      marginInline: 'auto',
    }
  }

  if (props.variant === 'modal') {
    return {
      aspectRatio: ar,
      width: `min(100%, calc(var(--modal-max-h) * ${w} / ${h}))`,
      maxHeight: 'var(--modal-max-h)',
      marginInline: 'auto',
    }
  }

  return {}
})

watch(
  () => props.src,
  () => {
    loaded.value = false
    failed.value = false
  },
)

function onLoad() {
  loaded.value = true
}

function onError() {
  failed.value = true
  loaded.value = false
}

function showImg() {
  return !failed.value
}
</script>

<template>
  <div
    class="app-image"
    :class="[
      `app-image--${variant}`,
      {
        'app-image--loaded': loaded && !failed,
        'app-image--failed': failed,
      },
    ]"
    :role="failed ? 'img' : undefined"
    :aria-label="failed ? alt || 'Image unavailable' : undefined"
  >
    <div class="app-image__shell" :style="shellStyle">
      <div class="app-image__placeholder" aria-hidden="true">
        <ImagePlaceholderIcon />
      </div>
      <img
        v-if="showImg()"
        class="app-image__img"
        :src="src"
        :alt="alt"
        :width="intrinsicW"
        :height="intrinsicH"
        :loading="loading"
        :decoding="decoding"
        @load="onLoad"
        @error="onError"
      />
      <div v-if="$slots.overlay" class="app-image__overlay">
        <slot name="overlay" />
      </div>
    </div>
  </div>
</template>

<style scoped>
.app-image {
  width: 100%;
  display: block;
}

.app-image__shell {
  position: relative;
  width: 100%;
  background: var(--color-silhouette);
  overflow: hidden;
}

.app-image__placeholder {
  position: absolute;
  inset: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  color: var(--color-text);
  pointer-events: none;
  z-index: 0;
  transition: opacity 0.25s ease;
}

.app-image--loaded .app-image__placeholder {
  opacity: 0;
}

.app-image--failed .app-image__placeholder {
  opacity: 1;
}

.app-image__img {
  position: relative;
  z-index: 1;
  display: block;
  width: 100%;
  opacity: 0;
  transition: opacity 0.3s ease;
}

.app-image__overlay {
  position: absolute;
  inset: 0;
  z-index: 2;
  pointer-events: none;
}

.app-image--loaded .app-image__img {
  opacity: 1;
}

.app-image--carousel {
  --carousel-max-h: min(56vh, 560px);
}

.app-image--modal {
  --modal-max-h: min(68vh, 720px);
}

.app-image--list .app-image__img {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.app-image--list :deep(.image-placeholder-icon) {
  width: 24px;
  height: 24px;
}

.app-image--carousel .app-image__img {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.app-image--carousel :deep(.image-placeholder-icon) {
  width: 28px;
  height: 28px;
}

.app-image--modal .app-image__img {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  object-fit: contain;
}

.app-image--modal :deep(.image-placeholder-icon) {
  width: 40px;
  height: 40px;
}

@media (max-width: 768px) {
  .app-image--carousel {
    --carousel-max-h: min(48vh, 360px);
  }

  .app-image--modal {
    --modal-max-h: min(62vh, 560px);
  }
}

@media (prefers-reduced-motion: reduce) {
  .app-image__placeholder,
  .app-image__img {
    transition-duration: 0.01ms !important;
  }
}
</style>
