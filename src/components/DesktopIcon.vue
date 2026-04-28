<script setup lang="ts">
defineProps<{
  glyph: string
  label: string
}>()

defineEmits<{
  open: []
}>()
</script>

<template>
  <button type="button" class="desktop-icon" @click="$emit('open')">
    <span class="desktop-icon__glyph">{{ glyph }}</span>
    <span class="desktop-icon__label">{{ label }}</span>
  </button>
</template>
