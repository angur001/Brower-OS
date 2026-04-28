import { computed, ref } from 'vue'
import type { FileSystemEntry } from '@/types/os'

type IterableFileSystemDirectoryHandle = FileSystemDirectoryHandle & {
  entries(): AsyncIterableIterator<[string, FileSystemHandle]>
}

type RemovableFileSystemDirectoryHandle = FileSystemDirectoryHandle & {
  removeEntry(name: string, options?: { recursive?: boolean }): Promise<void>
}

export const OPFS_SUPPORTED = 'storage' in navigator && 'getDirectory' in navigator.storage

function sanitizeEntryName(name: string) {
  return name.trim().replace(/[\\/:*?"<>|]/g, '-')
}

async function getRootDirectory() {
  if (!OPFS_SUPPORTED) {
    throw new Error('Origin Private File System is not available in this browser.')
  }

  return navigator.storage.getDirectory()
}

export function useOpfsFiles() {
  const entries = ref<FileSystemEntry[]>([])
  const tree = ref<FileSystemEntry[]>([])
  const currentPath = ref<string[]>([])
  const activeFileName = ref('')
  const activeFilePath = ref<string[]>([])
  const editorText = ref('')
  const status = ref('Ready')
  const activeFileLabel = computed(() => activeFileName.value || 'Untitled note')
  const currentPathLabel = computed(() => (currentPath.value.length ? `/${currentPath.value.join('/')}` : '/'))
  const breadcrumbs = computed(() => [
    { label: 'ROOT', path: [] as string[] },
    ...currentPath.value.map((segment, index) => ({
      label: segment,
      path: currentPath.value.slice(0, index + 1),
    })),
  ])

  async function getDirectoryByPath(path: string[], create = false) {
    let directory = await getRootDirectory()

    for (const segment of path) {
      directory = await directory.getDirectoryHandle(segment, { create })
    }

    return directory
  }

  async function listDirectory(path: string[]) {
    const directory = (await getDirectoryByPath(path)) as IterableFileSystemDirectoryHandle
    const directoryEntries: FileSystemEntry[] = []

    for await (const [name, handle] of directory.entries()) {
      const entryPath = [...path, name]

      if (handle.kind === 'directory') {
        directoryEntries.push({
          name,
          kind: 'directory',
          path: entryPath,
        })
        continue
      }

      const fileHandle = await directory.getFileHandle(name)
      const file = await fileHandle.getFile()
      directoryEntries.push({
        name,
        kind: 'file',
        path: entryPath,
        size: file.size,
        updatedAt: file.lastModified,
      })
    }

    return directoryEntries.sort((a, b) => {
      if (a.kind !== b.kind) return a.kind === 'directory' ? -1 : 1
      return a.name.localeCompare(b.name)
    })
  }

  async function buildTree(path: string[] = []) {
    const directoryEntries = await listDirectory(path)
    const nestedEntries: FileSystemEntry[] = []

    for (const entry of directoryEntries) {
      if (entry.kind === 'directory') {
        nestedEntries.push({
          ...entry,
          children: await buildTree(entry.path),
        })
        continue
      }

      nestedEntries.push(entry)
    }

    return nestedEntries
  }

  async function refreshFiles() {
    entries.value = await listDirectory(currentPath.value)
    tree.value = await buildTree()
  }

  async function createFile() {
    const baseName = 'untitled'
    let nextName = `${baseName}.txt`
    let index = 1
    const existingNames = new Set(entries.value.map((entry) => entry.name))

    while (existingNames.has(nextName)) {
      index += 1
      nextName = `${baseName}-${index}.txt`
    }

    activeFileName.value = nextName
    activeFilePath.value = [...currentPath.value, nextName]
    editorText.value = ''
    status.value = `Created ${nextName} in ${currentPathLabel.value}`
  }

  async function createDirectory(requestedName = '') {
    const baseName = sanitizeEntryName(requestedName) || 'New Folder'
    let nextName = baseName
    let index = 1
    const existingNames = new Set(entries.value.map((entry) => entry.name))

    while (existingNames.has(nextName)) {
      index += 1
      nextName = `${baseName} ${index}`
    }

    const directory = await getDirectoryByPath(currentPath.value)
    await directory.getDirectoryHandle(nextName, { create: true })
    await refreshFiles()
    status.value = `Created folder ${nextName}`
  }

  async function openDirectory(path: string[]) {
    currentPath.value = [...path]
    await refreshFiles()
    status.value = `Opened ${currentPathLabel.value}`
  }

  async function goUp() {
    if (!currentPath.value.length) return

    currentPath.value = currentPath.value.slice(0, -1)
    await refreshFiles()
    status.value = `Opened ${currentPathLabel.value}`
  }

  async function openFile(path: string[]) {
    const fileName = path.at(-1)
    if (!fileName) return

    const directory = await getDirectoryByPath(path.slice(0, -1))
    const fileHandle = await directory.getFileHandle(fileName)
    const file = await fileHandle.getFile()

    activeFileName.value = fileName
    activeFilePath.value = [...path]
    editorText.value = await file.text()
    status.value = `Opened /${path.join('/')}`
  }

  async function saveFile() {
    const trimmedName = sanitizeEntryName(activeFileName.value || 'untitled.txt')
    const fileName = trimmedName.includes('.') ? trimmedName : `${trimmedName}.txt`
    const parentPath = activeFilePath.value.length ? activeFilePath.value.slice(0, -1) : currentPath.value
    const directory = await getDirectoryByPath(parentPath, true)
    const fileHandle = await directory.getFileHandle(fileName, { create: true })
    const writable = await fileHandle.createWritable()

    await writable.write(editorText.value)
    await writable.close()

    activeFileName.value = fileName
    activeFilePath.value = [...parentPath, fileName]
    await refreshFiles()
    status.value = `Saved /${activeFilePath.value.join('/')}`
  }

  async function deleteEntry(entry: FileSystemEntry) {
    const directory = (await getDirectoryByPath(entry.path.slice(0, -1))) as RemovableFileSystemDirectoryHandle
    await directory.removeEntry(entry.name, { recursive: entry.kind === 'directory' })

    if (activeFilePath.value.join('/') === entry.path.join('/')) {
      activeFileName.value = ''
      activeFilePath.value = []
      editorText.value = ''
    }

    await refreshFiles()
    status.value = `Deleted ${entry.name}`
  }

  async function importDroppedFiles(droppedFiles: FileList) {
    const directory = await getDirectoryByPath(currentPath.value)

    for (const file of Array.from(droppedFiles)) {
      const fileHandle = await directory.getFileHandle(sanitizeEntryName(file.name), { create: true })
      const writable = await fileHandle.createWritable()
      await writable.write(await file.arrayBuffer())
      await writable.close()
    }

    await refreshFiles()
    status.value = `Imported ${droppedFiles.length} file${droppedFiles.length === 1 ? '' : 's'} into ${currentPathLabel.value}`
  }

  async function runSafely(action: () => Promise<void>) {
    try {
      await action()
    } catch (error) {
      status.value = error instanceof Error ? error.message : 'Something went wrong.'
    }
  }

  return {
    entries,
    tree,
    currentPath,
    currentPathLabel,
    breadcrumbs,
    activeFileName,
    activeFilePath,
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
  }
}
