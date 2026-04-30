<template>
  <div class="carousel-toolbar">
    <slot name="prev" />
    <div class="carousel-toolbar__stage">
      <slot name="stage" />
    </div>
    <slot name="next" />
  </div>
</template>

<style scoped>
.carousel-toolbar {
  display: flex;
  align-items: center;
  gap: 12px;
}

.carousel-toolbar__stage {
  flex: 1;
  min-width: 0;
}
</style>
