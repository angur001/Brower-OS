<script setup lang="ts">
import { ref } from 'vue'
import type { FileSystemEntry } from '@/types/os'

defineProps<{
  entries: FileSystemEntry[]
  tree: FileSystemEntry[]
  breadcrumbs: { label: string; path: string[] }[]
  currentPathLabel: string
}>()

const folderName = ref('')

const emit = defineEmits<{
  openDirectory: [path: string[]]
  openFile: [path: string[]]
  deleteEntry: [entry: FileSystemEntry]
  refreshFiles: []
  createFile: []
  createDirectory: [name: string]
  goUp: []
}>()

function createNamedDirectory() {
  emit('createDirectory', folderName.value)
  folderName.value = ''
}

function formatBytes(bytes: number) {
  if (bytes < 1024) return `${bytes} B`

  const units = ['KB', 'MB', 'GB']
  let size = bytes / 1024
  let unitIndex = 0

  while (size >= 1024 && unitIndex < units.length - 1) {
    size /= 1024
    unitIndex += 1
  }

  return `${size.toFixed(size >= 10 ? 0 : 1)} ${units[unitIndex]}`
}

</script>

<template>
  <section class="files-panel">
    <div class="panel-heading">
      <div>
        <p class="eyebrow">OPFS DRIVE</p>
        <h2>{{ currentPathLabel }}</h2>
      </div>
      <button type="button" class="pixel-button" @click="$emit('refreshFiles')">REFRESH</button>
    </div>

    <div class="file-toolbar" aria-label="File manager toolbar">
      <button type="button" class="pixel-button" @click="$emit('goUp')">UP</button>
      <form class="folder-name-form" @submit.prevent="createNamedDirectory">
        <input v-model="folderName" type="text" placeholder="Folder name" aria-label="Folder name" />
        <button type="submit" class="pixel-button">NEW DIR</button>
      </form>
      <button type="button" class="pixel-button" @click="$emit('createFile')">NEW FILE</button>
    </div>

    <nav class="breadcrumbs" aria-label="Current directory">
      <button
        v-for="crumb in breadcrumbs"
        :key="crumb.path.join('/') || 'root'"
        type="button"
        @click="$emit('openDirectory', crumb.path)"
      >
        {{ crumb.label }}
      </button>
    </nav>

    <p class="drop-hint">Drop files anywhere on the desktop to copy them into the open directory.</p>

    <div class="file-manager">
      <div v-if="entries.length" class="file-icon-grid" aria-label="Directory contents">
        <div v-for="entry in entries" :key="entry.path.join('/')" class="file-icon">
          <button
            type="button"
            class="file-icon__button"
            @click="entry.kind === 'directory' ? $emit('openDirectory', entry.path) : $emit('openFile', entry.path)"
          >
            <span class="file-icon__glyph">{{ entry.kind === 'directory' ? 'DIR' : 'TXT' }}</span>
            <span class="file-icon__label">{{ entry.name }}</span>
          </button>
          <small>{{ entry.kind === 'directory' ? 'Folder' : formatBytes(entry.size ?? 0) }}</small>
          <button type="button" class="icon-button file-icon__delete" aria-label="Delete entry" @click="$emit('deleteEntry', entry)">
            X
          </button>
        </div>
      </div>

      <div v-else class="empty-state">
        <strong>EMPTY DIRECTORY</strong>
        <span>Create a file, make a folder, or drag local files onto the desktop.</span>
      </div>
    </div>
  </section>
</template>
