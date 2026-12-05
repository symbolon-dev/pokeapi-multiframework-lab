// https://nuxt.com/docs/api/configuration/nuxt-config
// import process from 'node:process';
import tailwindcss from '@tailwindcss/vite';
import svgLoader from 'vite-svg-loader';

export default defineNuxtConfig({
    ssr: true,

    devtools: { enabled: true },
    hints: {
        features: {
            // logs disabled: false positives from reka-ui (shadcn-vue)
            hydration: { logs: false },
            lazyLoad: { logs: false },
            webVitals: { logs: false },
            thirdPartyScripts: { logs: false },
            htmlValidate: { logs: false },
        },
    },

    app: {
        head: {
            title: 'Pokémon Team Builder',
            meta: [
                { name: 'description', content: 'An application for browsing Pokémon' },
            ],
            htmlAttrs: {
                lang: 'en',
            },
        },
    },

    compatibilityDate: '2025-07-15',

    colorMode: {
        classSuffix: '',
        preference: 'system',
        fallback: 'light',
        storage: 'cookie',
    },

    css: ['~/assets/css/tailwind.css'],

    // dayjs: {
    //     locales: ['en'],
    //     defaultLocale: 'en',
    // },

    modules: [
        // '@nuxt/test-utils/module',
        '@nuxt/eslint',
        // '@nuxt/fonts',
        '@nuxt/hints',
        '@nuxt/icon',
        '@nuxt/image',
        '@nuxtjs/color-mode',
        '@vueuse/nuxt',
        'shadcn-nuxt',
        // 'dayjs-nuxt',
    ],

    shadcn: {
        prefix: '',
        componentDir: '@/components/ui',
    },

    eslint: {
        config: {
            standalone: false,
        },
    },

    nitro: {
        experimental: {
            openAPI: true,
        },
    },

    runtimeConfig: {
        apiBaseUrl: 'http://localhost:8000',
        public: {},
    },

    // Page ISR only. API proxy routes stay dynamic: route-level caching there
    // wraps the handler in a synthetic request (breaks getQuery) and adds a
    // stale second cache in front of Hono's in-memory data.
    routeRules: {
        '/': { isr: 86_400 }, // 24h
    },

    vite: {
        plugins: [
            tailwindcss(),
            svgLoader(),
        ],
        build: {
            sourcemap: false,
        },
        optimizeDeps: {
            include: [
                '@tanstack/vue-query',
                '@tanstack/vue-virtual',
                'class-variance-authority',
                'reka-ui',
                '@lucide/vue',
                'clsx',
                'tailwind-merge',
            ],
        },
    },
});
