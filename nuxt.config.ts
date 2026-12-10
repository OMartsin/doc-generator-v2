export default defineNuxtConfig({
  compatibilityDate: '2026-12-01',
  ssr: false,
  devtools: { enabled: false },
  modules: ['vuetify-nuxt-module'],
  css: ['~/assets/base.css'],
  components: [{ path: '~/components', pathPrefix: false }],
  app: {
    head: {
      title: 'Генератор документів',
      htmlAttrs: { lang: 'uk' },
      link: [{ rel: 'icon', type: 'image/png', href: '/favicon-32x32.png' }],
    },
  },
  runtimeConfig: {
    authPasswordHash: '',
    authSessionSecret: '',
    geminiApiKey: '',
    geminiModel: 'gemini-flash-lite-latest',
  },
  vuetify: {
    vuetifyOptions: {
      locale: { locale: 'uk' },
      icons: { defaultSet: 'mdi' },
      theme: { defaultTheme: 'system' },
    },
  },
})
