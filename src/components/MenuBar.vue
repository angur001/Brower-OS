<script setup lang="ts">
import type { WindowId } from '@/types/os'

defineProps<{
  status: string
}>()

defineEmits<{
  openWindow: [windowId: WindowId]
}>()
</script>

<template>
  <header class="menu-bar">
    <div class="brand">
      <span class="brand__mark">BOS</span>
      <span>Browser OS</span>
    </div>

    <nav class="menu-bar__actions" aria-label="Window actions">
      <button type="button" @click="$emit('openWindow', 'files')">Files</button>
      <button type="button" @click="$emit('openWindow', 'editor')">Editor</button>
      <button type="button" @click="$emit('openWindow', 'system')">System</button>
    </nav>

    <div class="status">{{ status }}</div>
  </header>
</template>
