<script setup lang="ts">
import { ACCEPTED_FILES, MAX_PAGES } from '~/domain/recognition/prepare-files'

const open = defineModel<boolean>({ required: true })
const files = ref<File[]>([])
const instruction = ref('')
const { run, running, stage, error } = useRecognition()

async function submit() {
  if (await run(files.value, instruction.value)) {
    open.value = false
    files.value = []
    instruction.value = ''
  }
}
</script>

<template>
  <v-dialog v-model="open" max-width="640" :persistent="running">
    <v-card title="Розпізнати документи">
      <v-card-text class="dialog-body">
        <v-file-input
          v-model="files"
          multiple
          chips
          :accept="ACCEPTED_FILES"
          label="Договір, заявка, CMR (PDF, JPG, PNG, DOCX)"
          :hint="`До ${MAX_PAGES} сторінок разом`"
          persistent-hint
          variant="outlined"
        />
        <v-textarea
          v-model="instruction"
          label="Інструкція"
          placeholder="Курс на 14.10.2026. Розділити на м/п Краковець: до кордону 80000 грн, решта — далі."
          rows="3"
          auto-grow
          variant="outlined"
          hide-details
        />
        <v-alert v-if="error" type="error" density="compact" :text="error" />
      </v-card-text>
      <v-card-actions>
        <span class="text-body-2">{{ stage }}</span>
        <v-spacer />
        <v-btn :disabled="running" @click="open = false">Скасувати</v-btn>
        <v-btn
          color="success"
          variant="flat"
          :loading="running"
          :disabled="!files.length && !instruction.trim()"
          @click="submit"
        >
          Розпізнати
        </v-btn>
      </v-card-actions>
    </v-card>
  </v-dialog>
</template>

<style scoped>
.dialog-body {
  display: flex;
  flex-direction: column;
  gap: 1rem;
}
</style>
