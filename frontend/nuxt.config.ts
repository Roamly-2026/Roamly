// https://nuxt.com/docs/api/configuration/nuxt-config
export default defineNuxtConfig({
  compatibilityDate: '2023-10-10',

  // Client-only app: the access token lives in the browser, so server rendering of protected
  // pages had no token (401s, and a /login <-> /groups redirect loop on reload)
  ssr: false,

  css: ['~/assets/css/tokens.css', '~/assets/css/utilities.css', '~/assets/css/main.css'],

  modules: [
    '@pinia/nuxt',
    '@pinia/colada-nuxt',
    '@nuxt/eslint',
    '@nuxt/ui',
    '@nuxtjs/google-fonts',
    '@nuxtjs/device',
  ],

  vite: {
    optimizeDeps: {
      include: ['libphonenumber-js', 'zod', 'leaflet', 'leaflet-control-geocoder'],
    },
  },

  imports: {
    dirs: ['utils/**', 'locales'],
  },

  postcss: {
    plugins: {
      '@tailwindcss/postcss': {},
    },
  },

  devServer: {
    port: 5000,
  },

  runtimeConfig: {
    // SSR internal  api url
    apiBaseUrl: 'http://localhost:3000/api',
    public: {
      apiBaseUrl: 'http://localhost:3000/api',
      socketUrl: 'http://localhost:3000',
    },
  },

  googleFonts: {
    families: {
      Quicksand: [400, 500, 600, 700],
    },
    display: 'swap',
  },

  icon: {
    serverBundle: {
      collections: ['heroicons', 'mdi'],
    },

    clientBundle: {
      scan: {
        globInclude: ['**/*.{vue,jsx,tsx,md,mdc,mdx,ts}'],
      },
    },
    fallbackToApi: false,
    localApiEndpoint: '/_icons',
  },

  components: [
    {
      path: '~/components',
      pathPrefix: false,
    },
  ],
});
