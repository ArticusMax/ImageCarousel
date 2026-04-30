<script setup>
const VIEW_W = 800;
const VIEW_H = 520;
const DOT_R = 100;
const CELL = 260;

const dots = [];
for (let row = 0; row * CELL < VIEW_H + CELL; row++) {
  for (let col = 0; col * CELL < VIEW_W + CELL; col++) {
    if ((row + col) % 2) continue;
    const x = CELL * (col + 0.5);
    const y = CELL * (row + 0.5);
    if (x >= DOT_R && x <= VIEW_W - DOT_R && y >= DOT_R && y <= VIEW_H - DOT_R) {
      dots.push({ x, y });
    }
  }
}
</script>

<template>
  <div class="retro-decor" aria-hidden="true">
    <svg
      class="retro-decor__svg"
      xmlns="http://www.w3.org/2000/svg"
      :viewBox="`0 0 ${VIEW_W} ${VIEW_H}`"
      preserveAspectRatio="xMidYMid slice"
      shape-rendering="geometricPrecision"
    >
      <circle
        v-for="(d, i) in dots"
        :key="i"
        :cx="d.x"
        :cy="d.y"
        :r="DOT_R"
        fill="currentColor"
        opacity="0.12"
      />
    </svg>
  </div>
</template>

<style scoped>
.retro-decor {
  position: fixed;
  inset: 0;
  z-index: 0;
  pointer-events: none;
  overflow: hidden;
  color: var(--color-silhouette);
}

.retro-decor__svg {
  width: 100%;
  height: 100%;
  min-height: 100vh;
  display: block;
}
</style>
