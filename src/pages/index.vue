<script setup>
import { ref, reactive, watch } from "vue";

import AppMenu from "@/components/AppMenu.vue";
import CarouselImage from "@/components/CarouselImage.vue";
import ImageFiltersModal from "@/components/ImageFiltersModal.vue";
import ImagesList from "@/components/ImagesList.vue";
import ImageModal from "@/components/ImageModal.vue";
import SelectedUrlsDock from "@/components/SelectedUrlsDock.vue";
import { usePicsumImages } from "@/lib/gallery.js";
import {
  defaultImageFilters,
  filtersFingerprint,
  loadPersistedGallery,
  savePersistedGallery,
} from "@/stores/persistedGallery.js";

const VIEW_MODES = new Set(["carousel", "list"]);

const persisted = loadPersistedGallery();

const imageFilters = reactive({
  ...defaultImageFilters(),
  ...(persisted?.filters ?? {}),
});

const viewMode = ref(
  persisted?.viewMode && VIEW_MODES.has(persisted.viewMode)
    ? persisted.viewMode
    : "carousel",
);

const filterModalOpen = ref(false);

const modalOpen = ref(false);
const modalInitialIndex = ref(0);

const selectedEntries = ref(persisted?.selectedEntries ?? []);
const statusMessage = ref("");
let statusTimer = null;

const { images, loading, error, retry, picDimensions } = usePicsumImages(
  imageFilters,
  {
    initialImages:
      persisted?.images?.length > 0 ? persisted.images : undefined,
  },
);

let persistTimer = null;
function schedulePersist() {
  if (persistTimer) clearTimeout(persistTimer);
  persistTimer = window.setTimeout(() => {
    persistTimer = null;
    const prev = loadPersistedGallery();
    const fp = filtersFingerprint(imageFilters);
    const prevFp = prev ? filtersFingerprint(prev.filters) : "";
    const keepPrevImages =
      error.value &&
      images.value.length === 0 &&
      prev &&
      prevFp === fp &&
      prev.images.length > 0;
    savePersistedGallery({
      viewMode: viewMode.value,
      filters: imageFilters,
      images: keepPrevImages ? prev.images : images.value,
      selectedEntries: selectedEntries.value,
    });
  }, 250);
}

watch(
  [viewMode, images, selectedEntries, imageFilters, loading, error],
  () => {
    if (loading.value) return;
    schedulePersist();
  },
  { deep: true },
);

function clearStatusTimer() {
  if (statusTimer) {
    clearTimeout(statusTimer);
    statusTimer = null;
  }
}

function announceStatus(text) {
  clearStatusTimer();
  statusMessage.value = text;
  statusTimer = window.setTimeout(() => {
    statusMessage.value = "";
    statusTimer = null;
  }, 2500);
}

function toggleSelect(slide) {
  const url = slide.url;
  const ix = selectedEntries.value.findIndex((e) => e.url === url);
  if (ix >= 0)
    selectedEntries.value = selectedEntries.value.filter((e) => e.url !== url);
  else
    selectedEntries.value = [...selectedEntries.value, { id: slide.id, url }];
}

function removeSelected(url) {
  selectedEntries.value = selectedEntries.value.filter((e) => e.url !== url);
  announceStatus("Removed from selection.");
}

function openModal(index) {
  modalInitialIndex.value = index;
  modalOpen.value = true;
}

function applyImageFilters(payload) {
  Object.assign(imageFilters, payload);
}
</script>

<template>
  <section class="page-home" aria-labelledby="carousel-heading">
    <h2 id="carousel-heading" class="sr-only">Image carousel gallery</h2>

    <AppMenu v-model="viewMode" @open-filters="filterModalOpen = true" />

    <ImageFiltersModal
      v-model="filterModalOpen"
      :filters="imageFilters"
      @apply="applyImageFilters"
    />

    <p v-if="loading" class="state">Loading images…</p>
    <div v-else-if="error" class="state state-error-wrap" role="alert">
      <p class="state-error">{{ error }}</p>
      <button type="button" class="retry-btn" @click="retry">Try again</button>
    </div>
    <template v-else>
      <CarouselImage
        v-if="viewMode === 'carousel'"
        :images="images"
        :selected-entries="selectedEntries"
        :image-width="picDimensions.width"
        :image-height="picDimensions.height"
        @open="openModal"
        @toggle-select="toggleSelect"
      />
      <ImagesList
        v-else
        :images="images"
        :selected-entries="selectedEntries"
        :image-width="picDimensions.width"
        :image-height="picDimensions.height"
        @open="openModal"
        @toggle-select="toggleSelect"
      />
    </template>

    <ImageModal
      v-model="modalOpen"
      :images="images"
      :initial-index="modalInitialIndex"
      :image-width="picDimensions.width"
      :image-height="picDimensions.height"
      :picsum-filters="imageFilters"
      :selected-entries="selectedEntries"
      @toggle-select="toggleSelect"
    />

    <p class="sr-only" role="status" aria-live="polite">{{ statusMessage }}</p>

    <SelectedUrlsDock
      v-if="!loading && !error"
      :entries="selectedEntries"
      @announce="announceStatus"
      @remove="removeSelected"
    />
  </section>
</template>

<style scoped>
.page-home {
  margin: 0 auto;
  width: 100%;

  gap: 32px;
  display: flex;
  align-items: center;
  flex-direction: column;
}

.state {
  margin: 48px auto;
  font-size: 17px;
  font-weight: 500;
  color: var(--color-text-muted);
}

.state-error-wrap {
  text-align: center;
}

.state-error {
  margin: 0 0 16px;
  color: var(--color-danger-text);
}

.retry-btn {
  cursor: pointer;
  padding: 11px 22px;
  font-size: 15px;
  font-weight: 600;
  font-family: var(--font-display);
  color: var(--color-btn-text);
  background: var(--color-btn-bg);
  border: none;
  border-radius: var(--radius-md);
  box-shadow: var(--shadow-soft);
  transition:
    transform 0.15s ease,
    box-shadow 0.2s ease;
}

.retry-btn:hover {
  transform: translateY(-2px);
  box-shadow: var(--shadow-ui);
}

.retry-btn:focus-visible {
  outline: 3px solid var(--color-focus);
  outline-offset: 3px;
}

@media (prefers-reduced-motion: reduce) {
  .retry-btn {
    transition-duration: 0.01ms !important;
  }

  .retry-btn:hover {
    transform: none;
  }
}

.sr-only {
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
</style>
