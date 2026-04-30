<script setup>
import { computed, watch } from "vue";

import CarouselItem from "@/components/CarouselItem.vue";
import CarouselNavButton from "@/components/CarouselNavButton.vue";
import CarouselToolbar from "@/components/CarouselToolbar.vue";
import { useInfinitePaging, usePrefersReducedMotion } from "@/lib/gallery.js";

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

const emit = defineEmits(["open", "toggle-select"]);

const SWIPE_THRESHOLD_PX = 56;

const prefersReducedMotion = usePrefersReducedMotion();

const {
  index: startIndex,
  direction: paneDirection,
  prev: pagingPrev,
  next: pagingNext,
  goTo: pagingGoTo,
} = useInfinitePaging(() => props.images.length);

let touchStartX = 0;
let touchStartY = 0;

const visibleSlides = computed(() => {
  const n = props.images.length;
  if (n === 0) return [];
  const i = ((startIndex.value % n) + n) % n;
  return [{ index: i, ...props.images[i] }];
});

const transitionName = computed(() => {
  if (prefersReducedMotion.value) return "carousel-pane-static";
  return `carousel-pane-${paneDirection.value}`;
});

function prev() {
  pagingPrev();
}

function next() {
  pagingNext();
}

function onCarouselKeydown(e) {
  if (e.key === "ArrowLeft") {
    e.preventDefault();
    prev();
    return;
  }
  if (e.key === "ArrowRight") {
    e.preventDefault();
    next();
  }
}

function onTouchStart(ev) {
  if (ev.changedTouches.length !== 1) return;
  const t = ev.changedTouches[0];
  touchStartX = t.clientX;
  touchStartY = t.clientY;
}

function onTouchEnd(ev) {
  if (ev.changedTouches.length !== 1) return;
  const t = ev.changedTouches[0];
  const dx = t.clientX - touchStartX;
  const dy = t.clientY - touchStartY;
  if (Math.abs(dx) < SWIPE_THRESHOLD_PX || Math.abs(dx) < Math.abs(dy)) return;
  if (dx > 0) prev();
  else next();
}

function isSelected(slide) {
  return props.selectedEntries.some((e) => e.url === slide.url);
}

watch(
  () => props.images.length,
  (len) => {
    if (len > 0) pagingGoTo(startIndex.value);
  },
);
</script>

<template>
  <div
    class="carousel-root"
    :class="{ 'carousel-root--reduced-motion': prefersReducedMotion }"
    tabindex="0"
    role="region"
    aria-roledescription="carousel"
    aria-label="Image gallery — click an image to enlarge; use the circle control to select"
    @keydown="onCarouselKeydown"
  >
    <CarouselToolbar>
      <template #prev>
        <CarouselNavButton
          direction="prev"
          label="Previous image"
          :disabled="images.length === 0"
          @click="prev"
        />
      </template>
      <template #stage>
        <div
          class="viewport"
          @touchstart.passive="onTouchStart"
          @touchend.passive="onTouchEnd"
        >
          <Transition :name="transitionName" mode="out-in">
            <div :key="startIndex" class="track">
              <CarouselItem
                v-for="slide in visibleSlides"
                :key="`${slide.id ?? slide.index}-${slide.url}-${slide.index}`"
                :slide="slide"
                :selected="isSelected(slide)"
                eager-loading
                :image-width="imageWidth"
                :image-height="imageHeight"
                :reduce-motion="prefersReducedMotion"
                @open="emit('open', $event)"
                @toggle-select="emit('toggle-select', $event)"
              />
            </div>
          </Transition>
        </div>
      </template>
      <template #next>
        <CarouselNavButton
          direction="next"
          label="Next image"
          :disabled="images.length === 0"
          @click="next"
        />
      </template>
    </CarouselToolbar>
  </div>
</template>

<style scoped>
.carousel-root {
  width: 100%;
  max-width: min(1200px, 100%);
  outline: none;
}

.carousel-root:focus-visible {
  box-shadow: 0 0 0 3px var(--color-selected-ring);
  border-radius: var(--radius-lg);
}

.viewport {
  overflow: hidden;
  border-radius: var(--radius-md);
  background: var(--color-silhouette);
  box-shadow: var(--shadow-ui);
}

.track {
  display: flex;
  justify-content: center;
  align-items: center;
  padding: clamp(10px, 2vw, 18px);
  min-height: clamp(200px, 38vw, 520px);
}

.carousel-pane-next-enter-active,
.carousel-pane-next-leave-active,
.carousel-pane-prev-enter-active,
.carousel-pane-prev-leave-active {
  transition:
    opacity 0.35s ease,
    transform 0.4s cubic-bezier(0.4, 0, 0.2, 1);
}

.carousel-pane-next-enter-from {
  opacity: 0;
  transform: translateX(18px);
}

.carousel-pane-next-leave-to {
  opacity: 0;
  transform: translateX(-18px);
}

.carousel-pane-prev-enter-from {
  opacity: 0;
  transform: translateX(-18px);
}

.carousel-pane-prev-leave-to {
  opacity: 0;
  transform: translateX(18px);
}

.carousel-pane-static-enter-active,
.carousel-pane-static-leave-active {
  transition: opacity 0.15s ease;
}

.carousel-pane-static-enter-from,
.carousel-pane-static-leave-to {
  opacity: 0.8;
}

@media (prefers-reduced-motion: reduce) {
  .carousel-pane-next-enter-active,
  .carousel-pane-next-leave-active,
  .carousel-pane-prev-enter-active,
  .carousel-pane-prev-leave-active {
    transition-duration: 0.01ms !important;
  }
}

@media (max-width: 768px) {
  .track {
    min-height: min(52vw, 280px);
  }
}
</style>
