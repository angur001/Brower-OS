import { ref } from 'vue'
import type { DesktopWindow, WindowId, WindowResizeDirection, WindowResizePreview } from '@/types/os'

const initialWindows: DesktopWindow[] = [
  { id: 'files', title: 'FILE MANAGER', x: 32, y: 104, width: 660, height: 520, zIndex: 12, isOpen: true },
  { id: 'editor', title: 'TEXT EDITOR', x: 724, y: 86, width: 620, height: 536, zIndex: 14, isOpen: true },
  { id: 'system', title: 'SYSTEM INFO', x: 1080, y: 142, width: 328, height: 336, zIndex: 11, isOpen: true },
]

export function useWindowManager() {
  const highestZIndex = ref(20)
  const windows = ref<DesktopWindow[]>(initialWindows.map((windowItem) => ({ ...windowItem })))
  const resizePreview = ref<WindowResizePreview | null>(null)

  function bringToFront(windowId: WindowId) {
    const targetWindow = windows.value.find((windowItem) => windowItem.id === windowId)
    if (!targetWindow) return

    highestZIndex.value += 1
    targetWindow.zIndex = highestZIndex.value
  }

  function openWindow(windowId: WindowId) {
    const targetWindow = windows.value.find((windowItem) => windowItem.id === windowId)
    if (!targetWindow) return

    targetWindow.isOpen = true
    bringToFront(windowId)
  }

  function closeWindow(windowId: WindowId) {
    const targetWindow = windows.value.find((windowItem) => windowItem.id === windowId)
    if (!targetWindow) return

    targetWindow.isOpen = false
  }

  function startWindowDrag(event: PointerEvent, windowItem: DesktopWindow) {
    const target = event.target as HTMLElement
    if (target.closest('button')) return

    bringToFront(windowItem.id)
    const pointerStartX = event.clientX
    const pointerStartY = event.clientY
    const windowStartX = windowItem.x
    const windowStartY = windowItem.y

    const moveWindow = (moveEvent: PointerEvent) => {
      windowItem.x = Math.max(8, windowStartX + moveEvent.clientX - pointerStartX)
      windowItem.y = Math.max(70, windowStartY + moveEvent.clientY - pointerStartY)
    }

    const stopDrag = () => {
      window.removeEventListener('pointermove', moveWindow)
      window.removeEventListener('pointerup', stopDrag)
    }

    window.addEventListener('pointermove', moveWindow)
    window.addEventListener('pointerup', stopDrag, { once: true })
  }

  function startWindowResize(event: PointerEvent, windowItem: DesktopWindow, direction: WindowResizeDirection) {
    event.preventDefault()
    event.stopPropagation()
    bringToFront(windowItem.id)

    const minWidth = 280
    const minHeight = 220
    const pointerStartX = event.clientX
    const pointerStartY = event.clientY
    const startX = windowItem.x
    const startY = windowItem.y
    const startWidth = windowItem.width
    const startHeight = windowItem.height

    resizePreview.value = {
      x: startX,
      y: startY,
      width: startWidth,
      height: startHeight,
      zIndex: highestZIndex.value + 1,
    }

    const calculatePreview = (moveEvent: PointerEvent): WindowResizePreview => {
      const deltaX = moveEvent.clientX - pointerStartX
      const deltaY = moveEvent.clientY - pointerStartY
      let nextX = startX
      let nextY = startY
      let nextWidth = startWidth
      let nextHeight = startHeight

      if (direction.includes('e')) {
        nextWidth = Math.max(minWidth, startWidth + deltaX)
      }

      if (direction.includes('s')) {
        nextHeight = Math.max(minHeight, startHeight + deltaY)
      }

      if (direction.includes('w')) {
        const rawWidth = startWidth - deltaX
        nextWidth = Math.max(minWidth, rawWidth)
        nextX = startX + (startWidth - nextWidth)
      }

      if (direction.includes('n')) {
        const rawHeight = startHeight - deltaY
        nextHeight = Math.max(minHeight, rawHeight)
        nextY = startY + (startHeight - nextHeight)
      }

      return {
        x: Math.max(8, nextX),
        y: Math.max(70, nextY),
        width: nextWidth,
        height: nextHeight,
        zIndex: highestZIndex.value + 1,
      }
    }

    const previewResize = (moveEvent: PointerEvent) => {
      resizePreview.value = calculatePreview(moveEvent)
    }

    const applyResize = (upEvent: PointerEvent) => {
      const finalPreview = calculatePreview(upEvent)
      windowItem.x = finalPreview.x
      windowItem.y = finalPreview.y
      windowItem.width = finalPreview.width
      windowItem.height = finalPreview.height
      resizePreview.value = null
      window.removeEventListener('pointermove', previewResize)
      window.removeEventListener('pointerup', applyResize)
    }

    window.addEventListener('pointermove', previewResize)
    window.addEventListener('pointerup', applyResize, { once: true })
  }

  return {
    windows,
    resizePreview,
    bringToFront,
    openWindow,
    closeWindow,
    startWindowDrag,
    startWindowResize,
  }
}
