<script setup lang="ts">
const { draft, sourceHint } = useDraft()
const basis = computed(() => draft.value.basis)
</script>

<template>
  <section v-if="draft.documentSet !== 'invoice'" class="form-section">
    <h3>Підстава</h3>
    <v-btn-toggle v-model="basis.combined" mandatory color="success" variant="outlined" divided>
      <v-btn :value="false">Договір і заявка</v-btn>
      <v-btn :value="true">Договір-заявка</v-btn>
    </v-btn-toggle>
    <div v-if="basis.combined" class="form-row">
      <v-text-field v-model="basis.contractNumber" label="№ договору-заявки" variant="outlined" :hint="sourceHint('contractNumber')" persistent-hint />
      <DateField v-model="basis.contractDate" label="Дата договору-заявки" :hint="sourceHint('contractDate')" persistent-hint />
    </div>
    <div v-else class="form-row">
      <v-text-field v-model="basis.contractNumber" label="№ договору" variant="outlined" :hint="sourceHint('contractNumber')" persistent-hint />
      <DateField v-model="basis.contractDate" label="Дата договору" :hint="sourceHint('contractDate')" persistent-hint />
      <v-text-field v-model="basis.orderNumber" label="№ заявки" variant="outlined" :hint="sourceHint('orderNumber')" persistent-hint />
      <DateField v-model="basis.orderDate" label="Дата заявки" :hint="sourceHint('orderDate')" persistent-hint />
    </div>
  </section>
</template>
