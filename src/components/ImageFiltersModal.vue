<script setup>
import { reactive, watch, nextTick } from "vue";

import AppCheckbox from "@/components/AppCheckbox.vue";
import AppRadio from "@/components/AppRadio.vue";
import XmarkIcon from "@/components/icons/XmarkIcon.vue";

const FORMAT_RADIO_NAME = "filters-image-format";

const PIXEL_MIN = 1;
const PIXEL_MAX = 5000;

const props = defineProps({
  modelValue: {
    type: Boolean,
    default: false,
  },
  filters: {
    type: Object,
    required: true,
  },
});

const emit = defineEmits(["update:modelValue", "apply"]);

const draft = reactive({
  width: 400,
  height: "",
  specificId: "",
  grayscale: false,
  blur: 0,
  format: "jpg",
});

const fieldErrors = reactive({
  width: "",
  height: "",
  specificId: "",
  blur: "",
});

function clearErrors() {
  fieldErrors.width = "";
  fieldErrors.height = "";
  fieldErrors.specificId = "";
  fieldErrors.blur = "";
}

function syncDraft() {
  const f = props.filters;
  draft.width = f.width ?? 400;
  draft.height = f.height == null || f.height === "" ? "" : String(f.height);
  draft.specificId = f.specificId ?? "";
  draft.grayscale = Boolean(f.grayscale);
  draft.blur = Math.min(10, Math.max(0, Number(f.blur) || 0));
  draft.format = f.format === "webp" ? "webp" : "jpg";
}

watch(
  () => props.modelValue,
  (open) => {
    if (open) {
      syncDraft();
      clearErrors();
    }
  },
);

watch(
  () => ({
    w: draft.width,
    h: draft.height,
    id: draft.specificId,
    b: draft.blur,
    g: draft.grayscale,
    f: draft.format,
  }),
  () => {
    clearErrors();
  },
);

function close() {
  emit("update:modelValue", false);
}

function validate() {
  clearErrors();
  let ok = true;

  const rawW = draft.width;
  const w = Number(rawW);
  if (
    rawW === "" ||
    rawW === null ||
    typeof rawW === "undefined" ||
    Number.isNaN(w) ||
    !Number.isFinite(w) ||
    !Number.isInteger(w)
  ) {
    fieldErrors.width = "Enter a whole number.";
    ok = false;
  } else if (w < PIXEL_MIN || w > PIXEL_MAX) {
    fieldErrors.width = `Width must be between ${PIXEL_MIN} and ${PIXEL_MAX}.`;
    ok = false;
  }

  const heightTrimmed = String(draft.height ?? "").trim();
  if (heightTrimmed !== "") {
    const h = Number(heightTrimmed);
    if (Number.isNaN(h) || !Number.isInteger(h)) {
      fieldErrors.height = "Enter a whole number or leave empty for square.";
      ok = false;
    } else if (h < PIXEL_MIN || h > PIXEL_MAX) {
      fieldErrors.height = `Height must be between ${PIXEL_MIN} and ${PIXEL_MAX}.`;
      ok = false;
    }
  }

  const idTrimmed = String(draft.specificId ?? "").trim();
  if (idTrimmed !== "" && !/^\d+$/.test(idTrimmed)) {
    fieldErrors.specificId = "Photo ID must be digits only.";
    ok = false;
  }

  const rawB = draft.blur;
  const b = Number(rawB);
  if (
    rawB === "" ||
    rawB === null ||
    typeof rawB === "undefined" ||
    Number.isNaN(b) ||
    !Number.isFinite(b) ||
    !Number.isInteger(b)
  ) {
    fieldErrors.blur = "Blur must be a whole number.";
    ok = false;
  } else if (b < 0 || b > 10) {
    fieldErrors.blur = "Blur must be from 0 (off) through 10.";
    ok = false;
  }

  return ok;
}

function focusFirstInvalid() {
  const order = [
    ["width", "filters-input-width"],
    ["height", "filters-input-height"],
    ["specificId", "filters-input-specific-id"],
    ["blur", "filters-input-blur"],
  ];
  for (const [key, id] of order) {
    if (fieldErrors[key]) {
      document.getElementById(id)?.focus();
      break;
    }
  }
}

function apply() {
  if (!validate()) {
    nextTick(() => focusFirstInvalid());
    return;
  }

  const heightTrimmed = String(draft.height ?? "").trim();
  const heightRaw = heightTrimmed === "" ? null : Number(heightTrimmed);
  const height =
    heightRaw == null || Number.isNaN(heightRaw)
      ? null
      : Math.max(PIXEL_MIN, Math.min(PIXEL_MAX, Math.round(heightRaw)));

  emit("apply", {
    width: Math.max(
      PIXEL_MIN,
      Math.min(PIXEL_MAX, Math.round(Number(draft.width))),
    ),
    height,
    specificId: String(draft.specificId ?? "").trim(),
    grayscale: draft.grayscale,
    blur: Math.min(10, Math.max(0, Number(draft.blur) || 0)),
    format: draft.format === "webp" ? "webp" : "jpg",
  });
  close();
}

function onBackdropKeydown(e) {
  if (e.key === "Escape") {
    e.preventDefault();
    close();
  }
}
</script>

<template>
  <Teleport to="body">
    <div
      v-if="modelValue"
      class="filters-modal"
      role="dialog"
      aria-modal="true"
      aria-labelledby="filters-modal-title"
      @keydown="onBackdropKeydown"
    >
      <div class="filters-modal__backdrop" @click="close" />
      <div class="filters-modal__dialog" tabindex="-1" @click.stop>
        <button
          type="button"
          class="filters-modal__close"
          aria-label="Close"
          @click="close"
        >
          <XmarkIcon />
        </button>

        <h2 id="filters-modal-title" class="filters-modal__title">
          Image settings
        </h2>
        <p class="filters-modal__hint">
          These options apply to picsum.photos URLs for thumbnails and
          fullscreen view.
        </p>

        <div class="filters-modal__fields">
          <fieldset class="filters-modal__fieldset">
            <legend class="filters-modal__legend">Size</legend>
            <label class="filters-modal__label" for="filters-input-width">
              Width (px)
              <input
                id="filters-input-width"
                v-model.number="draft.width"
                class="filters-modal__input"
                :class="{ 'filters-modal__input--invalid': !!fieldErrors.width }"
                type="number"
                min="1"
                max="5000"
                step="1"
                :aria-invalid="!!fieldErrors.width"
                :aria-describedby="
                  fieldErrors.width ? 'filters-error-width' : undefined
                "
              />
              <span
                v-if="fieldErrors.width"
                id="filters-error-width"
                class="filters-modal__error"
                role="alert"
              >
                {{ fieldErrors.width }}
              </span>
            </label>
            <label class="filters-modal__label" for="filters-input-height">
              Height (px), optional
              <input
                id="filters-input-height"
                v-model="draft.height"
                class="filters-modal__input"
                :class="{ 'filters-modal__input--invalid': !!fieldErrors.height }"
                type="number"
                min="1"
                max="5000"
                step="1"
                placeholder="Square when empty"
                :aria-invalid="!!fieldErrors.height"
                :aria-describedby="
                  fieldErrors.height ? 'filters-error-height' : undefined
                "
              />
              <span
                v-if="fieldErrors.height"
                id="filters-error-height"
                class="filters-modal__error"
                role="alert"
              >
                {{ fieldErrors.height }}
              </span>
            </label>
          </fieldset>

          <label
            class="filters-modal__label filters-modal__label--full"
            for="filters-input-specific-id"
          >
            Photo ID (leave empty for API list)
            <input
              id="filters-input-specific-id"
              v-model="draft.specificId"
              class="filters-modal__input"
              :class="{
                'filters-modal__input--invalid': !!fieldErrors.specificId,
              }"
              type="text"
              inputmode="numeric"
              autocomplete="off"
              placeholder="e.g. 237"
              :aria-invalid="!!fieldErrors.specificId"
              :aria-describedby="
                fieldErrors.specificId
                  ? 'filters-error-specific-id'
                  : undefined
              "
            />
            <span
              v-if="fieldErrors.specificId"
              id="filters-error-specific-id"
              class="filters-modal__error"
              role="alert"
            >
              {{ fieldErrors.specificId }}
            </span>
          </label>

          <fieldset class="filters-modal__fieldset">
            <legend class="filters-modal__legend">Effects</legend>
            <div class="filters-modal__effects-check">
              <AppCheckbox v-model="draft.grayscale">Grayscale</AppCheckbox>
            </div>
            <label class="filters-modal__label" for="filters-input-blur">
              Blur (0 off, 1–10)
              <input
                id="filters-input-blur"
                v-model.number="draft.blur"
                class="filters-modal__input filters-modal__input--narrow"
                :class="{ 'filters-modal__input--invalid': !!fieldErrors.blur }"
                type="number"
                min="0"
                max="10"
                step="1"
                :aria-invalid="!!fieldErrors.blur"
                :aria-describedby="
                  fieldErrors.blur ? 'filters-error-blur' : undefined
                "
              />
              <span
                v-if="fieldErrors.blur"
                id="filters-error-blur"
                class="filters-modal__error"
                role="alert"
              >
                {{ fieldErrors.blur }}
              </span>
            </label>
          </fieldset>

          <fieldset class="filters-modal__fieldset">
            <legend class="filters-modal__legend">Format</legend>
            <div class="filters-modal__radios">
              <AppRadio
                v-model="draft.format"
                :name="FORMAT_RADIO_NAME"
                value="jpg"
              >
                JPG
              </AppRadio>
              <AppRadio
                v-model="draft.format"
                :name="FORMAT_RADIO_NAME"
                value="webp"
              >
                WebP
              </AppRadio>
            </div>
          </fieldset>
        </div>

        <div class="filters-modal__actions">
          <button type="button" class="filters-modal__btn" @click="close">
            Cancel
          </button>
          <button
            type="button"
            class="filters-modal__btn filters-modal__btn--primary"
            @click="apply"
          >
            Apply
          </button>
        </div>
      </div>
    </div>
  </Teleport>
</template>

<style scoped>
.filters-modal {
  position: fixed;
  inset: 0;
  z-index: 210;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: clamp(12px, 3vw, 24px);
}

.filters-modal__backdrop {
  position: absolute;
  inset: 0;
  background: rgba(43, 5, 8, 0.88);
  backdrop-filter: blur(8px);
}

.filters-modal__dialog {
  position: relative;
  z-index: 1;
  width: min(96vw, 420px);
  max-height: min(90vh, 720px);
  overflow: auto;
  padding: 28px 20px 20px;
  border-radius: var(--radius-lg);
  border: 2px solid var(--color-border);
  background: var(--color-surface);
  box-shadow: var(--shadow-ui);
  outline: none;
}

.filters-modal__close {
  position: absolute;
  top: 10px;
  right: 12px;
  width: 44px;
  height: 44px;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 0;
  color: var(--color-btn-text);
  cursor: pointer;
  background: var(--color-btn-bg);
  border: none;
  border-radius: var(--radius-pill);
  transition:
    background 0.2s ease,
    transform 0.15s ease;
}

.filters-modal__close:hover {
  background: var(--color-focus);
  transform: scale(1.06);
}

.filters-modal__close:focus-visible {
  outline: 3px solid var(--color-focus);
  outline-offset: 2px;
}

.filters-modal__title {
  margin: 0 40px 6px 0;
  font-size: 19px;
  font-weight: 700;
  font-family: var(--font-display);
  letter-spacing: 1px;
  color: var(--color-text);
}

.filters-modal__hint {
  margin: 0 0 20px;
  font-size: 13px;
  font-weight: 500;
  line-height: 1.45;
  color: var(--color-text-soft);
}

.filters-modal__fields {
  gap: 48px;
  display: flex;
  flex-direction: column;
}

.filters-modal__input--invalid {
  border-color: var(--color-danger-text);
}

.filters-modal__error {
  margin: 0;
  font-size: 12px;
  font-weight: 500;
  line-height: 1.35;
  color: var(--color-danger-text);
}

.filters-modal__fieldset {
  margin: 0;
  padding: 0;
  border: none;
  background: var(--color-silhouette);
}

.filters-modal__legend {
  padding: 0;
  font-size: 12px;
  font-weight: 600;
  font-family: var(--font-display);
  letter-spacing: 2px;
  text-transform: uppercase;
  color: var(--color-text-soft);
}

.filters-modal__label {
  display: flex;
  flex-direction: column;
  gap: 6px;
  margin-top: 10px;
  font-size: 13px;
  font-weight: 500;
  font-family: var(--font-display);
  color: var(--color-text-muted);
}

.filters-modal__label:first-of-type {
  margin-top: 8px;
}

.filters-modal__label--full {
  margin-top: 0;
}

.filters-modal__input {
  width: 100%;
  box-sizing: border-box;
  padding: 9px 11px;
  font-size: 14px;
  font-family: var(--font-display);
  font-weight: 500;
  color: var(--color-text);
  background: var(--color-surface-elevated);
  border: 2px solid var(--color-border);
  border-radius: var(--radius-sm);
}

.filters-modal__input::placeholder {
  color: var(--color-text-soft);
}

.filters-modal__input:focus-visible {
  outline: 3px solid var(--color-focus);
  outline-offset: 1px;
}

.filters-modal__input--narrow {
  max-width: 112px;
}

.filters-modal__effects-check {
  margin-top: 8px;
}

.filters-modal__radios {
  display: flex;
  flex-wrap: wrap;
  gap: 16px;
  margin-top: 8px;
}

.filters-modal__actions {
  display: flex;
  flex-wrap: wrap;
  justify-content: flex-end;
  gap: 10px;
  margin-top: 22px;
  padding-top: 16px;
  border-top: 2px solid var(--color-border);
}

.filters-modal__btn {
  min-height: 44px;
  padding: 0 19px;
  font-size: 14px;
  font-weight: 600;
  font-family: var(--font-display);
  color: var(--color-text);
  cursor: pointer;
  background: var(--color-surface-elevated);
  border: 2px solid var(--color-border);
  border-radius: var(--radius-md);
  transition:
    background 0.2s ease,
    transform 0.15s ease;
}

.filters-modal__btn:hover {
  background: var(--color-bg-highlight);
}

.filters-modal__btn:focus-visible {
  outline: 3px solid var(--color-focus);
  outline-offset: 2px;
}

.filters-modal__btn--primary {
  color: var(--color-btn-text);
  background: var(--color-btn-bg);
  border-color: transparent;
}

.filters-modal__btn--primary:hover {
  background: var(--color-focus);
}

@media (prefers-reduced-motion: reduce) {
  .filters-modal__close,
  .filters-modal__btn {
    transition-duration: 0.01ms !important;
  }
}
</style>
