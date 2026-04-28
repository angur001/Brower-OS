<script setup lang="ts">
defineProps<{
  opfsSupported: boolean
}>()
</script>

<template>
  <section class="system-panel">
    <p class="eyebrow">STORAGE</p>
    <h2>Origin Private File System</h2>
    <p>
      Files are stored privately for this site origin. They persist across reloads, but are not visible
      in your regular downloads folder unless you export or copy them.
    </p>

    <div class="system-card" :class="{ 'system-card--ok': opfsSupported }">
      <span>{{ opfsSupported ? 'READY' : 'OFFLINE' }}</span>
      <strong>{{ opfsSupported ? 'OPFS IS AVAILABLE' : 'USE A CHROMIUM BROWSER' }}</strong>
    </div>
  </section>
</template>
