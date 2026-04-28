<script setup lang="ts">
import type { DesktopWindow, WindowId, WindowResizeDirection } from '@/types/os'

defineProps<{
  windowItem: DesktopWindow
}>()

defineEmits<{
  close: [windowId: WindowId]
  focus: [windowId: WindowId]
  dragStart: [event: PointerEvent, windowItem: DesktopWindow]
  resizeStart: [event: PointerEvent, windowItem: DesktopWindow, direction: WindowResizeDirection]
}>()

const resizeDirections: WindowResizeDirection[] = ['n', 'e', 's', 'w', 'ne', 'se', 'sw', 'nw']
</script>

<template>
  <article
    v-show="windowItem.isOpen"
    class="pixel-window"
    :class="`pixel-window--${windowItem.id}`"
    :style="{
      left: `${windowItem.x}px`,
      top: `${windowItem.y}px`,
      width: `${windowItem.width}px`,
      height: `${windowItem.height}px`,
      zIndex: windowItem.zIndex,
    }"
    @pointerdown="$emit('focus', windowItem.id)"
  >
    <header class="pixel-window__titlebar" @pointerdown="$emit('dragStart', $event, windowItem)">
      <span class="pixel-window__grip" aria-hidden="true"></span>
      <strong>{{ windowItem.title }}</strong>
      <button type="button" aria-label="Close window" @click="$emit('close', windowItem.id)">X</button>
    </header>

    <div class="pixel-window__body">
      <slot></slot>
    </div>

    <span
      v-for="direction in resizeDirections"
      :key="direction"
      class="pixel-window__resize-handle"
      :class="`pixel-window__resize-handle--${direction}`"
      aria-hidden="true"
      @pointerdown="$emit('resizeStart', $event, windowItem, direction)"
    ></span>
  </article>
</template>
