<script setup lang="ts">
const { draft, sourceHint } = useDraft()
const basis = computed(() => draft.value.basis)
</script>

<template>
  <section v-if="draft.documentSet !== 'invoice'" class="form-section">
    <h3>Підстава</h3>
    <div class="form-row">
      <v-text-field v-model="basis.contractNumber" label="№ договору" variant="outlined" :hint="sourceHint('contractNumber')" persistent-hint />
      <DateField v-model="basis.contractDate" label="Дата договору" :hint="sourceHint('contractDate')" persistent-hint />
      <v-text-field v-model="basis.orderNumber" label="№ заявки" variant="outlined" :hint="sourceHint('orderNumber')" persistent-hint />
      <DateField v-model="basis.orderDate" label="Дата заявки" :hint="sourceHint('orderDate')" persistent-hint />
    </div>
  </section>
</template>
