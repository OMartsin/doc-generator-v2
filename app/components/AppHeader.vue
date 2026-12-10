<script setup lang="ts">
import { api } from '~/utils/api'

const route = useRoute()
const authorized = useState('authorized', () => false)

async function logout() {
  await api('/api/auth/logout', { method: 'POST' })
  authorized.value = false
  await navigateTo('/login')
}
</script>

<template>
  <header v-if="route.path !== '/login'" class="header">
    <nav class="header-nav">
      <v-btn to="/" variant="text" :active="route.path === '/'" color="success">Документи</v-btn>
      <v-btn to="/journal" variant="text" :active="route.path === '/journal'" color="success">Журнал</v-btn>
    </nav>
    <v-btn variant="text" @click="logout">Вийти</v-btn>
  </header>
</template>

<style scoped>
.header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 0.75rem 2rem;
  background-color: var(--panel-background);
  box-shadow: var(--panel-shadow);
}

.header-nav {
  display: flex;
  gap: 1rem;
}
</style>
