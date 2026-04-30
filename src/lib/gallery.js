import { ref, watch, computed, onMounted, onBeforeUnmount } from "vue";

const MAX_SIZE = 5000;
const LARGE_SIZE = 1600;
const LIST_URL = "https://picsum.photos/v2/list?limit=30";

function clamp(value, min = 1, max = MAX_SIZE) {
  return Math.max(min, Math.min(max, Math.round(value)));
}

function buildImageUrl(id, width, height, options = {}) {
  const w = clamp(width || 400);
  const h = clamp(height || w);
  const ext = options.format === "webp" ? ".webp" : ".jpg";

  let url = `https://picsum.photos/id/${id}/${w}/${h}${ext}`;

  const params = [];
  if (options.grayscale) params.push("grayscale");
  if (options.blur >= 1 && options.blur <= 10)
    params.push(`blur=${options.blur}`);
  if (params.length > 0) url += `?${params.join("&")}`;

  return url;
}

export function buildLargeImageUrl(item, filters) {
  if (!item?.id) return item?.url ?? "";

  const width = Number(filters.width) || 400;
  const height = Number(filters.height) || width;
  const ratio = width / height;

  let largeWidth = LARGE_SIZE;
  let largeHeight = Math.round(LARGE_SIZE / ratio);

  if (largeHeight > LARGE_SIZE) {
    largeHeight = LARGE_SIZE;
    largeWidth = Math.round(LARGE_SIZE * ratio);
  }

  return buildImageUrl(item.id, largeWidth, largeHeight, {
    grayscale: filters.grayscale,
    blur: Number(filters.blur) || 0,
    format: filters.format,
  });
}

export function useInfinitePaging(getLength) {
  const index = ref(0);
  const direction = ref("next");

  function prev() {
    const total = getLength();
    if (total <= 0) return;
    direction.value = "prev";
    index.value = (index.value - 1 + total) % total;
  }

  function next() {
    const total = getLength();
    if (total <= 0) return;
    direction.value = "next";
    index.value = (index.value + 1) % total;
  }

  function goTo(newIndex) {
    const total = getLength();
    if (total <= 0) return;
    index.value = ((newIndex % total) + total) % total;
  }

  return { index, direction, prev, next, goTo };
}

export function usePrefersReducedMotion() {
  const reduced = ref(false);
  let mediaQuery = null;

  function onMotionPreferenceChange(e) {
    reduced.value = e.matches;
  }

  onMounted(() => {
    mediaQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    reduced.value = mediaQuery.matches;
    mediaQuery.addEventListener("change", onMotionPreferenceChange);
  });

  onBeforeUnmount(() => {
    mediaQuery?.removeEventListener("change", onMotionPreferenceChange);
  });

  return reduced;
}

export function usePicsumImages(filters, options = {}) {
  const hasInitialData =
    Array.isArray(options.initialImages) && options.initialImages.length > 0;

  const images = ref(
    hasInitialData
      ? options.initialImages.map((img) => ({
          id: String(img.id ?? ""),
          url: img.url,
        }))
      : [],
  );
  const loading = ref(!hasInitialData);
  const error = ref(null);

  const picDimensions = computed(() => ({
    width: Number(filters.width) || 400,
    height: Number(filters.height) || Number(filters.width) || 400,
  }));

  async function loadImages() {
    loading.value = true;
    error.value = null;

    const imageOptions = {
      grayscale: Boolean(filters.grayscale),
      blur: Math.min(10, Math.max(0, Number(filters.blur) || 0)),
      format: filters.format,
    };

    try {
      const specificId = String(filters.specificId ?? "").trim();

      if (specificId) {
        const url = buildImageUrl(
          specificId,
          Number(filters.width) || 400,
          Number(filters.height) || Number(filters.width) || 400,
          imageOptions,
        );
        images.value = [{ id: specificId, url }];
        return;
      }

      const response = await fetch(LIST_URL);
      if (!response.ok) throw new Error(`HTTP ${response.status}`);

      const data = await response.json();
      images.value = data.map((item) => ({
        id: String(item.id),
        url: buildImageUrl(
          item.id,
          Number(filters.width) || 400,
          Number(filters.height) || Number(filters.width) || 400,
          imageOptions,
        ),
      }));
    } catch (e) {
      images.value = [];
      error.value = e.message || "Failed to load images";
    } finally {
      loading.value = false;
    }
  }

  watch(filters, loadImages, { deep: true, immediate: !hasInitialData });

  return { images, loading, error, retry: loadImages, picDimensions };
}
