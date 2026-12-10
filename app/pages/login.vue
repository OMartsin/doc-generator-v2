<script setup lang="ts">
import { api, errorMessage } from '~/utils/api'

const password = ref('')
const error = ref<string | null>(null)
const busy = ref(false)
const authorized = useState('authorized', () => false)

async function login() {
  busy.value = true
  error.value = null
  try {
    await api('/api/auth/login', { method: 'POST', body: { password: password.value } })
    authorized.value = true
    await navigateTo('/')
  } catch (caught) {
    error.value = errorMessage(caught)
  } finally {
    busy.value = false
  }
}
</script>

<template>
  <div class="login">
    <form class="form-section" @submit.prevent="login">
      <h2>Вхід</h2>
      <v-text-field v-model="password" type="password" label="Пароль" variant="outlined" hide-details autofocus />
      <v-alert v-if="error" type="error" density="compact" :text="error" />
      <v-btn type="submit" color="success" :loading="busy" block>Увійти</v-btn>
    </form>
  </div>
</template>

<style scoped>
.login {
  max-width: 360px;
  margin: 15vh auto 0;
  padding: 0 1rem;
}
</style>
