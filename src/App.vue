<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import DesktopIcon from '@/components/DesktopIcon.vue'
import EditorPanel from '@/components/EditorPanel.vue'
import FilesPanel from '@/components/FilesPanel.vue'
import MenuBar from '@/components/MenuBar.vue'
import PixelWindow from '@/components/PixelWindow.vue'
import SystemPanel from '@/components/SystemPanel.vue'
import TaskBar from '@/components/TaskBar.vue'
import { OPFS_SUPPORTED, useOpfsFiles } from '@/composables/useOpfsFiles'
import { useWindowManager } from '@/composables/useWindowManager'
import type { FileSystemEntry, WindowId } from '@/types/os'

const isDraggingOver = ref(false)

const {
  entries,
  tree,
  currentPathLabel,
  breadcrumbs,
  activeFileName,
  editorText,
  status,
  activeFileLabel,
  createFile,
  createDirectory,
  openDirectory,
  goUp,
  openFile,
  saveFile,
  deleteEntry,
  refreshFiles,
  importDroppedFiles,
  runSafely,
} = useOpfsFiles()

const {
  windows,
  resizePreview,
  bringToFront,
  openWindow,
  closeWindow,
  startWindowDrag,
  startWindowResize,
} = useWindowManager()
const desktopEntries = computed(() => tree.value)

function runWindowAction(windowId: WindowId) {
  openWindow(windowId)
}

async function openDesktopDirectory(directory: FileSystemEntry) {
  await openDirectory(directory.path)
  openWindow('files')
}

async function openDesktopEntry(entry: FileSystemEntry) {
  if (entry.kind === 'directory') {
    await openDesktopDirectory(entry)
    return
  }

  await openFileInEditor(entry.path)
}

async function openFileInEditor(path: string[]) {
  await openFile(path)
  openWindow('editor')
}

async function createFileInEditor() {
  await createFile()
  openWindow('editor')
}

async function handleDrop(event: DragEvent) {
  isDraggingOver.value = false

  const droppedFiles = event.dataTransfer?.files
  if (!droppedFiles?.length) return

  await runSafely(() => importDroppedFiles(droppedFiles))
  openWindow('files')
}

onMounted(() => {
  if (!OPFS_SUPPORTED) {
    status.value = 'OPFS is not supported in this browser. Try Chrome, Edge, or another Chromium browser.'
    return
  }

  runSafely(refreshFiles)
})
</script>

<template>
  <main
    class="desktop"
    :class="{ 'is-dragging-over': isDraggingOver }"
    @dragover.prevent="isDraggingOver = true"
    @dragleave.self="isDraggingOver = false"
    @drop.prevent="handleDrop"
  >
    <MenuBar :status="status" @open-window="runWindowAction" />

    <section class="desktop-icons" aria-label="Desktop files and folders">
      <DesktopIcon
        v-for="entry in desktopEntries"
        :key="entry.path.join('/')"
        :glyph="entry.kind === 'directory' ? 'DIR' : 'TXT'"
        :label="entry.name"
        @open="runSafely(() => openDesktopEntry(entry))"
      />
      <p v-if="!desktopEntries.length" class="desktop-empty">
        Open File Manager and create a folder or file to place it on the desktop.
      </p>
    </section>

    <PixelWindow
      v-for="windowItem in windows"
      :key="windowItem.id"
      :window-item="windowItem"
      @close="closeWindow"
      @focus="bringToFront"
      @drag-start="startWindowDrag"
      @resize-start="startWindowResize"
    >
      <FilesPanel
        v-if="windowItem.id === 'files'"
        :entries="entries"
        :tree="tree"
        :breadcrumbs="breadcrumbs"
        :current-path-label="currentPathLabel"
        @open-directory="(path) => runSafely(() => openDirectory(path))"
        @open-file="(path) => runSafely(() => openFileInEditor(path))"
        @delete-entry="(entry) => runSafely(() => deleteEntry(entry))"
        @refresh-files="runSafely(refreshFiles)"
        @create-file="runSafely(createFileInEditor)"
        @create-directory="(name) => runSafely(() => createDirectory(name))"
        @go-up="runSafely(goUp)"
      />

      <EditorPanel
        v-else-if="windowItem.id === 'editor'"
        :file-name="activeFileName"
        :text="editorText"
        :active-file-label="activeFileLabel"
        @update:file-name="(value) => (activeFileName = value)"
        @update:text="(value) => (editorText = value)"
        @save-file="runSafely(saveFile)"
      />

      <SystemPanel v-else :opfs-supported="OPFS_SUPPORTED" />
    </PixelWindow>

    <div
      v-if="resizePreview"
      class="resize-preview"
      :style="{
        left: `${resizePreview.x}px`,
        top: `${resizePreview.y}px`,
        width: `${resizePreview.width}px`,
        height: `${resizePreview.height}px`,
        zIndex: resizePreview.zIndex,
      }"
    ></div>

    <TaskBar
      :windows="windows"
      @new-file="runSafely(createFileInEditor)"
      @save-file="runSafely(saveFile)"
      @refresh-files="runSafely(refreshFiles)"
      @open-window="runWindowAction"
    />

    <div v-if="isDraggingOver" class="drop-overlay">
      <strong>Drop to import</strong>
      <span>Files will be copied into OPFS.</span>
    </div>
  </main>
</template>