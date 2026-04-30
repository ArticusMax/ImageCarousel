<script setup>
import { computed, watch, ref, onBeforeUnmount, nextTick } from "vue";

import AppImage from "@/components/AppImage.vue";
import CarouselNavButton from "@/components/CarouselNavButton.vue";
import CarouselToolbar from "@/components/CarouselToolbar.vue";
import XmarkIcon from "@/components/icons/XmarkIcon.vue";
import {
  buildLargeImageUrl,
  useInfinitePaging,
  usePrefersReducedMotion,
} from "@/lib/gallery.js";
import { defaultImageFilters } from "@/stores/persistedGallery.js";

const props = defineProps({
  modelValue: {
    type: Boolean,
    default: false,
  },
  images: {
    type: Array,
    required: true,
    validator: (v) =>
      Array.isArray(v) &&
      v.every((item) => item && typeof item.url === "string"),
  },
  initialIndex: {
    type: Number,
    default: 0,
  },
  imageWidth: {
    type: Number,
    default: 400,
  },
  imageHeight: {
    type: Number,
    default: 280,
  },
  picsumFilters: {
    type: Object,
    default: () => defaultImageFilters(),
  },
  selectedEntries: {
    type: Array,
    default: () => [],
  },
});

const emit = defineEmits(["update:modelValue", "toggle-select"]);

const SWIPE_THRESHOLD_PX = 56;

let touchStartX = 0;
let touchStartY = 0;

const modalRoot = ref(null);
const prefersReducedMotion = usePrefersReducedMotion();

const paging = useInfinitePaging(() => props.images.length);

const modalIndexNum = computed(() => {
  const n = props.images.length;
  if (!n) return 0;
  return ((paging.index.value % n) + n) % n;
});
const paneKey = computed(() => {
  const n = props.images.length;
  if (!n) return "empty";
  const i = ((paging.index.value % n) + n) % n;
  return `${i}-${props.images[i]?.url ?? ""}`;
});

const currentSlide = computed(() => {
  const n = props.images.length;
  if (n <= 0) return null;
  const i = ((paging.index.value % n) + n) % n;
  return props.images[i];
});

const largeSrc = computed(() =>
  currentSlide.value
    ? buildLargeImageUrl(currentSlide.value, props.picsumFilters)
    : "",
);

const currentSlideSelected = computed(() => {
  const s = currentSlide.value;
  if (!s) return false;
  return props.selectedEntries.some((e) => e.url === s.url);
});

function onPickClick() {
  if (currentSlide.value) emit("toggle-select", currentSlide.value);
}

const transitionName = computed(() => {
  if (prefersReducedMotion.value) return "modal-pane-static";
  return `modal-pane-${paging.direction.value}`;
});

function close() {
  emit("update:modelValue", false);
}

function onBackdropKeydown(e) {
  if (e.key === "Escape") {
    e.preventDefault();
    close();
    return;
  }
  if (e.key === "ArrowLeft") {
    e.preventDefault();
    paging.prev();
    return;
  }
  if (e.key === "ArrowRight") {
    e.preventDefault();
    paging.next();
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
  if (dx > 0) paging.prev();
  else paging.next();
}

function syncOpenState(open) {
  if (open) {
    paging.direction.value = "next";
    paging.goTo(props.initialIndex);
    document.body.style.overflow = "hidden";
    nextTick(() => modalRoot.value?.focus());
  } else {
    document.body.style.overflow = "";
  }
}

watch(
  () => props.modelValue,
  (open) => {
    syncOpenState(open);
  },
);

watch(
  () => props.initialIndex,
  () => {
    if (props.modelValue) {
      paging.direction.value = "next";
      paging.goTo(props.initialIndex);
    }
  },
);

watch(
  () => props.images.length,
  (len) => {
    if (len > 0) paging.goTo(paging.index.value);
  },
);

onBeforeUnmount(() => {
  document.body.style.overflow = "";
});
</script>

<template>
  <Teleport to="body">
    <div
      v-if="modelValue"
      ref="modalRoot"
      class="image-modal"
      tabindex="-1"
      @keydown="onBackdropKeydown"
    >
      <div
        class="image-modal__backdrop"
        aria-hidden="true"
        @click.self="close"
      />

      <div
        class="image-modal__dialog"
        role="dialog"
        aria-modal="true"
        aria-label="Fullscreen viewer — use the circle on the image to add or remove from selection"
        @click.stop
      >
        <button
          type="button"
          class="image-modal__close"
          aria-label="Close"
          @click="close"
        >
          <XmarkIcon />
        </button>

        <p class="image-modal__counter" aria-live="polite">
          <template v-if="images.length">
            {{ modalIndexNum + 1 }} / {{ images.length }}
          </template>
        </p>

        <CarouselToolbar>
          <template #prev>
            <CarouselNavButton
              direction="prev"
              label="Previous image"
              :disabled="images.length === 0"
              @click="paging.prev()"
            />
          </template>
          <template #stage>
            <div
              class="image-modal__viewport"
              @touchstart.passive="onTouchStart"
              @touchend.passive="onTouchEnd"
            >
              <Transition :name="transitionName" mode="out-in">
                <div v-if="currentSlide" :key="paneKey" class="image-modal__pane">
                  <div class="image-modal__figure">
                    <AppImage
                      variant="modal"
                      :src="largeSrc"
                      :width="imageWidth"
                      :height="imageHeight"
                      :alt="
                        currentSlide.id
                          ? `Photo ${currentSlide.id}`
                          : 'Fullscreen image'
                      "
                      loading="eager"
                      @click="onPickClick"
                    >
                      <template #overlay>
                        <button
                          type="button"
                          class="image-modal__pick"
                          :aria-label="
                            currentSlideSelected
                              ? 'Remove from selection'
                              : 'Add to selection'
                          "
                          :aria-pressed="currentSlideSelected"
                        >
                          <span
                            class="image-modal__pick-ring"
                            aria-hidden="true"
                          >
                            <span
                              v-if="currentSlideSelected"
                              class="image-modal__pick-dot"
                            />
                          </span>
                        </button>
                      </template>
                    </AppImage>
                  </div>
                </div>
              </Transition>
            </div>
          </template>
          <template #next>
            <CarouselNavButton
              direction="next"
              label="Next image"
              :disabled="images.length === 0"
              @click="paging.next()"
            />
          </template>
        </CarouselToolbar>
      </div>
    </div>
  </Teleport>
</template>

<style scoped>
.image-modal {
  position: fixed;
  inset: 0;
  z-index: 200;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: clamp(12px, 3vw, 24px);
}

.image-modal__backdrop {
  position: absolute;
  inset: 0;
  background: rgba(43, 5, 8, 0.88);
  backdrop-filter: blur(8px);
}

.image-modal__dialog {
  position: relative;
  z-index: 1;
  width: min(96vw, 1200px);
  max-height: min(92vh, 900px);
  padding: 16px 16px 40px;
  border-radius: var(--radius-lg);
  border: 2px solid var(--color-border);
  background: var(--color-surface);
  box-shadow: var(--shadow-ui);
  outline: none;
}

.image-modal__close {
  position: absolute;
  top: 10px;
  right: 12px;
  width: 44px;
  height: 44px;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 0;
  font-size: 28px;
  line-height: 1;
  color: var(--color-btn-text);
  cursor: pointer;
  background: var(--color-btn-bg);
  border: none;
  border-radius: var(--radius-pill);
  transition:
    background 0.2s ease,
    transform 0.15s ease;
}

.image-modal__close:hover {
  background: var(--color-focus);
  transform: scale(1.06);
}

.image-modal__close:focus-visible {
  outline: 3px solid var(--color-focus);
  outline-offset: 2px;
}

.image-modal__counter {
  margin: 0 0 12px;
  text-align: center;
  font-size: 14px;
  font-family: var(--font-display);
  font-weight: 600;
  letter-spacing: 1px;
  text-transform: uppercase;
  color: var(--color-text-soft);
}

.image-modal__viewport {
  overflow: hidden;
  border-radius: var(--radius-md);
  background: var(--color-silhouette);
  min-height: min(55vh, 520px);
  display: flex;
  align-items: center;
  justify-content: center;
}

.image-modal__pane {
  width: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
}

.image-modal__figure {
  width: 100%;
  max-width: 100%;
  display: flex;
  justify-content: center;
}

.image-modal__pick {
  position: absolute;
  top: 8px;
  right: 8px;
  width: 36px;
  height: 36px;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 0;
  margin: 0;
  border: none;
  border-radius: 50%;
  cursor: pointer;
  background: rgba(43, 5, 8, 0.35);
  outline: 3px solid transparent;
  transition: outline-color 0.2s ease;
  pointer-events: auto;
}

.image-modal__pick:focus-visible {
  outline-color: var(--color-focus);
}

.image-modal__pick-ring {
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

.image-modal__pick-dot {
  width: 8px;
  height: 8px;
  border-radius: 50%;
  background: #fff;
}

.modal-pane-next-enter-active,
.modal-pane-next-leave-active,
.modal-pane-prev-enter-active,
.modal-pane-prev-leave-active {
  transition:
    opacity 0.35s ease,
    transform 0.4s cubic-bezier(0.4, 0, 0.2, 1);
}

.modal-pane-next-enter-from {
  opacity: 0;
  transform: translateX(22px);
}

.modal-pane-next-leave-to {
  opacity: 0;
  transform: translateX(-22px);
}

.modal-pane-prev-enter-from {
  opacity: 0;
  transform: translateX(-22px);
}

.modal-pane-prev-leave-to {
  opacity: 0;
  transform: translateX(22px);
}

.modal-pane-static-enter-active,
.modal-pane-static-leave-active {
  transition: opacity 0.15s ease;
}

.modal-pane-static-enter-from,
.modal-pane-static-leave-to {
  opacity: 0.75;
}

@media (prefers-reduced-motion: reduce) {
  .modal-pane-next-enter-active,
  .modal-pane-next-leave-active,
  .modal-pane-prev-enter-active,
  .modal-pane-prev-leave-active,
  .image-modal__close {
    transition-duration: 0.01ms !important;
  }
}

@media (max-width: 768px) {
  .image-modal__dialog {
    padding: 36px 8px 12px;
    width: 100%;
  }

  .image-modal__viewport {
    min-height: 42vh;
  }
}
</style>
