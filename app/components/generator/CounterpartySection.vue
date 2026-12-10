<script setup lang="ts">
import type { CounterpartyRole } from '#shared/types/draft'
import { mfoFromIban, ROLE_LABELS } from '~/domain/counterparty'
import { edrpouError, ibanError, ipnError } from '~/domain/validation'

const { draft, sourceHint } = useDraft()
const cp = computed(() => draft.value.counterparty)
const isInvoice = computed(() => draft.value.documentSet === 'invoice')
const withAkt = computed(() => draft.value.documentSet === 'rakhunok-akt')

const roles = (Object.keys(ROLE_LABELS) as CounterpartyRole[]).map(value => ({ value, title: ROLE_LABELS[value].uk }))

const errors = computed(() => ({
  edrpou: edrpouError(cp.value.edrpou),
  ipn: ipnError(cp.value.ipn),
  iban: ibanError(cp.value.iban),
}))
</script>

<template>
  <section class="form-section">
    <h3>Контрагент</h3>
    <CounterpartyPicker />
    <div class="form-row">
      <v-select v-model="cp.role" :items="roles" label="Роль" variant="outlined" :hint="sourceHint('role')" persistent-hint />
      <v-text-field
        v-model="cp.fullName"
        :label="isInvoice ? 'Назва (латиницею)' : 'Повна назва'"
        variant="outlined"
        :hint="sourceHint('fullName')"
        persistent-hint
      />
      <v-text-field v-if="withAkt" v-model="cp.shortName" label="Скорочена назва" variant="outlined" :hint="sourceHint('shortName')" persistent-hint />
    </div>
    <v-text-field
      v-model="cp.address"
      :label="isInvoice ? 'Адреса (латиницею)' : 'Юридична адреса'"
      variant="outlined"
      :hint="sourceHint('address')"
      persistent-hint
    />
    <div v-if="!isInvoice" class="form-row">
      <v-text-field v-model="cp.edrpou" label="ЄДРПОУ" variant="outlined" :error-messages="errors.edrpou ?? undefined" :hint="sourceHint('edrpou')" persistent-hint />
      <v-text-field v-if="withAkt" v-model="cp.ipn" label="ІПН (якщо платник ПДВ)" variant="outlined" :error-messages="errors.ipn ?? undefined" :hint="sourceHint('ipn')" persistent-hint />
      <v-text-field v-if="withAkt" v-model="cp.phone" label="Телефон" variant="outlined" :hint="sourceHint('phone')" persistent-hint />
    </div>
    <template v-if="withAkt">
      <div class="form-row">
        <v-text-field v-model="cp.iban" label="IBAN" variant="outlined" :error-messages="errors.iban ?? undefined" :hint="sourceHint('iban')" persistent-hint />
        <v-text-field v-model="cp.bank" label="Банк" variant="outlined" :hint="sourceHint('bank')" persistent-hint />
        <v-text-field :model-value="mfoFromIban(cp.iban)" label="МФО (з IBAN)" variant="outlined" readonly />
      </div>
      <div class="form-row">
        <v-text-field v-model="cp.signerPosition" label="Посада підписанта" variant="outlined" :hint="sourceHint('signerPosition')" persistent-hint />
        <v-text-field v-model="cp.signerName" label="Ім’я ПРІЗВИЩЕ підписанта" variant="outlined" :hint="sourceHint('signerName')" persistent-hint />
      </div>
    </template>
  </section>
</template>
