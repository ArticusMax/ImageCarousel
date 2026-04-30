<template>
  <div class="layout-default">
    <RetroDecor />
    <AppHeader />
    <main class="layout-default__main">
      <router-view />
    </main>
  </div>
</template>

<script setup>
import AppHeader from "@/components/AppHeader.vue";
import RetroDecor from "@/components/RetroDecor.vue";
</script>

<style scoped>
.layout-default {
  position: relative;
  z-index: 1;
  min-height: 100vh;
  background-color: var(--color-bg);
  color: var(--color-text);
}

.layout-default__main {
  position: relative;
  z-index: 1;
  width: 100%;
  height: 100%;
  padding: 32px 16px 180px;
}
</style>
