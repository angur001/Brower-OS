<script setup lang="ts">
import type { DesktopWindow, WindowId } from '@/types/os'

defineProps<{
  windows: DesktopWindow[]
}>()

defineEmits<{
  newFile: []
  saveFile: []
  refreshFiles: []
  openWindow: [windowId: WindowId]
}>()
</script>

<template>
  <footer class="taskbar" aria-label="Task bar">
    <button type="button" class="taskbar__start" @click="$emit('openWindow', 'system')">START</button>

    <div class="taskbar__windows">
      <button
        v-for="windowItem in windows"
        :key="windowItem.id"
        type="button"
        :class="{ 'is-open': windowItem.isOpen }"
        @click="$emit('openWindow', windowItem.id)"
      >
        {{ windowItem.title }}
      </button>
    </div>

    <div class="taskbar__quick-actions">
      <button type="button" @click="$emit('newFile')">NEW</button>
      <button type="button" @click="$emit('saveFile')">SAVE</button>
      <button type="button" @click="$emit('refreshFiles')">SYNC</button>
    </div>
  </footer>
</template>
