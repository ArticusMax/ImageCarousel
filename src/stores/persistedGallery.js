const STORAGE_KEY = 'image-carousel-gallery'
const STORAGE_VERSION = 1

const DEFAULT_FILTERS = {
  width: 400,
  height: null,
  specificId: '',
  grayscale: false,
  blur: 0,
  format: 'jpg',
}

export function defaultImageFilters() {
  return { ...DEFAULT_FILTERS }
}

export function filtersFingerprint(filters) {
  return JSON.stringify({
    width: filters.width,
    height: filters.height,
    specificId: String(filters.specificId ?? '').trim(),
    grayscale: Boolean(filters.grayscale),
    blur: Number(filters.blur) || 0,
    format: filters.format === 'webp' ? 'webp' : 'jpg',
  })
}

export function loadPersistedGallery() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return null
    const data = JSON.parse(raw)
    if (!data || data.v !== STORAGE_VERSION) return null
    if (!data.filters || typeof data.filters !== 'object') return null
    return {
      viewMode: typeof data.viewMode === 'string' ? data.viewMode : 'carousel',
      filters: { ...DEFAULT_FILTERS, ...data.filters },
      images: Array.isArray(data.images) ? data.images : [],
      selectedEntries: Array.isArray(data.selectedEntries)
        ? data.selectedEntries
        : [],
    }
  } catch {
    return null
  }
}

export function savePersistedGallery({
  viewMode,
  filters,
  images,
  selectedEntries,
}) {
  try {
    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({
        v: STORAGE_VERSION,
        viewMode,
        filters: { ...filters },
        images: images.map((item) => ({
          id: item.id != null ? String(item.id) : '',
          url: item.url,
        })),
        selectedEntries: selectedEntries.map((e) => ({
          id: e.id != null ? String(e.id) : '',
          url: e.url,
        })),
      }),
    )
  } catch {}
}
