<script setup lang="ts">
import type { FileSystemEntry } from '@/types/os'

defineProps<{
  entries: FileSystemEntry[]
  level?: number
}>()

defineEmits<{
  openDirectory: [path: string[]]
  openFile: [path: string[]]
}>()
</script>

<template>
  <ul class="directory-tree" :style="{ paddingLeft: `${(level ?? 0) * 12}px` }">
    <li v-for="entry in entries" :key="entry.path.join('/')">
      <button
        type="button"
        class="directory-tree__item"
        :class="`directory-tree__item--${entry.kind}`"
        @click="entry.kind === 'directory' ? $emit('openDirectory', entry.path) : $emit('openFile', entry.path)"
      >
        <span>{{ entry.kind === 'directory' ? 'DIR' : 'TXT' }}</span>
        {{ entry.name }}
      </button>

      <DirectoryTree
        v-if="entry.kind === 'directory' && entry.children?.length"
        :entries="entry.children"
        :level="(level ?? 0) + 1"
        @open-directory="$emit('openDirectory', $event)"
        @open-file="$emit('openFile', $event)"
      />
    </li>
  </ul>
</template>
