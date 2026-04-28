export type FileSystemEntry = {
  name: string
  kind: 'file' | 'directory'
  path: string[]
  size?: number
  updatedAt?: number
  children?: FileSystemEntry[]
}

export type WindowId = 'files' | 'editor' | 'system'
export type WindowResizeDirection = 'n' | 'e' | 's' | 'w' | 'ne' | 'se' | 'sw' | 'nw'

export type DesktopWindow = {
  id: WindowId
  title: string
  x: number
  y: number
  width: number
  height: number
  zIndex: number
  isOpen: boolean
}

export type WindowResizePreview = {
  x: number
  y: number
  width: number
  height: number
  zIndex: number
}

export type DesktopIcon = {
  id: string
  label: string
  glyph: string
  windowId?: WindowId
  action?: 'new-file' | 'save-file' | 'refresh-files'
}
