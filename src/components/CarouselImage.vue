<script setup>
import { computed, ref, watch, onMounted, onUnmounted } from "vue";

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
const DESKTOP_VISIBLE = 3;
const MOBILE_BREAKPOINT = 768;
const SLIDE_GAP_PX = 12;

const prefersReducedMotion = usePrefersReducedMotion();

const {
  index: startIndex,
  direction: paneDirection,
  prev: pagingPrev,
  next: pagingNext,
  goTo: pagingGoTo,
} = useInfinitePaging(() => props.images.length);

const visibleCount = ref(1);

onMounted(() => {
  const mq = window.matchMedia(`(min-width: ${MOBILE_BREAKPOINT + 1}px)`);

  const update = () => {
    visibleCount.value = mq.matches ? DESKTOP_VISIBLE : 1;
  };
  update();
  mq.addEventListener("change", update);

  onUnmounted(() => mq.removeEventListener("change", update));
});

let touchStartX = 0;
let touchStartY = 0;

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

const visibleSlides = computed(() => {
  const n = props.images.length;
  if (n === 0) return [];

  const count = Math.min(visibleCount.value, n);
  const slides = [];

  for (let j = 0; j < count; j++) {
    const idx = (((startIndex.value + j) % n) + n) % n;
    slides.push({ index: idx, ...props.images[idx] });
  }
  return slides;
});

const slotStyle = computed(() => {
  const count = Math.min(visibleCount.value, props.images.length || 1);
  if (count <= 1) return { flex: "1 1 100%", maxWidth: "100%" };

  const totalGap = (count - 1) * SLIDE_GAP_PX;
  const basis = `calc((100% - ${totalGap}px) / ${count})`;
  return { flex: `0 0 ${basis}`, maxWidth: basis };
});

const transitionName = computed(() => {
  if (prefersReducedMotion.value) return "csl-static";
  return `csl-${paneDirection.value}`;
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
  } else if (e.key === "ArrowRight") {
    e.preventDefault();
    next();
  }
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
          <TransitionGroup :name="transitionName" tag="div" class="track">
            <div
              v-for="slide in visibleSlides"
              :key="slide.index"
              class="track__slot"
              :style="slotStyle"
            >
              <CarouselItem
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
          </TransitionGroup>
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
  position: relative;
  display: flex;
  gap: 12px;
  justify-content: center;
  align-items: center;
  padding: clamp(10px, 2vw, 18px);
  min-height: clamp(200px, 38vw, 520px);
}

.track__slot {
  min-width: 0;
}

.csl-next-enter-active,
.csl-next-leave-active,
.csl-prev-enter-active,
.csl-prev-leave-active {
  transition:
    opacity 0.32s ease,
    transform 0.38s cubic-bezier(0.4, 0, 0.2, 1);
}

.csl-next-move,
.csl-prev-move {
  transition: transform 0.38s cubic-bezier(0.4, 0, 0.2, 1);
}

.csl-next-enter-from {
  opacity: 0;
  transform: translateX(40px);
}

.csl-next-leave-to {
  opacity: 0;
  transform: translateX(-40px);
}

.csl-next-leave-active {
  position: absolute;
}

.csl-prev-enter-from {
  opacity: 0;
  transform: translateX(-40px);
}

.csl-prev-leave-to {
  opacity: 0;
  transform: translateX(40px);
}

.csl-prev-leave-active {
  position: absolute;
}

.csl-static-enter-active,
.csl-static-leave-active {
  transition: opacity 0.15s ease;
}

.csl-static-enter-from,
.csl-static-leave-to {
  opacity: 0.8;
}

.csl-static-leave-active {
  position: absolute;
}

.csl-static-move {
  transition: transform 0.2s ease;
}

@media (prefers-reduced-motion: reduce) {
  .csl-next-enter-active,
  .csl-next-leave-active,
  .csl-prev-enter-active,
  .csl-prev-leave-active,
  .csl-next-move,
  .csl-prev-move {
    transition-duration: 0.01ms !important;
  }
}

@media (max-width: 768px) {
  .track {
    min-height: min(52vw, 280px);
  }
}
</style>
