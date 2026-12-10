<script setup lang="ts">
const { lastStats } = useRecognition()

const number = (value: number) => value.toLocaleString('uk-UA')
const megabytes = (bytes: number) => (bytes / 1024 / 1024).toFixed(2)
</script>

<template>
  <v-chip v-if="lastStats" variant="tonal" prepend-icon="mdi-chart-box-outline">
    {{ lastStats.model }}: {{ number(lastStats.totalTokens) }} токенів
    (вхід {{ number(lastStats.inputTokens) }}, вихід {{ number(lastStats.outputTokens) }})
    · {{ (lastStats.durationMs / 1000).toFixed(1) }} с · {{ megabytes(lastStats.payloadBytes) }} МБ
  </v-chip>
</template>
