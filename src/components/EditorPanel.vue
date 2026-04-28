<script setup lang="ts">
defineProps<{
  fileName: string
  text: string
  activeFileLabel: string
}>()

defineEmits<{
  'update:fileName': [value: string]
  'update:text': [value: string]
  saveFile: []
}>()
</script>

<template>
  <section class="editor-panel">
    <label>
      <span>FILE NAME</span>
      <input
        :value="fileName"
        type="text"
        placeholder="untitled.txt"
        @input="$emit('update:fileName', ($event.target as HTMLInputElement).value)"
      />
    </label>

    <textarea
      :value="text"
      spellcheck="false"
      :placeholder="`Write in ${activeFileLabel}...`"
      @input="$emit('update:text', ($event.target as HTMLTextAreaElement).value)"
    ></textarea>

    <footer>
      <span>{{ text.length }} CHARS</span>
      <button type="button" class="pixel-button" @click="$emit('saveFile')">SAVE TO OPFS</button>
    </footer>
  </section>
</template>
