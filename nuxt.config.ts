// https://nuxt.com/docs/api/configuration/nuxt-config
import tailwindcss from '@tailwindcss/vite'
import { createContentSecurityPolicy } from './security/content-security-policy'

const isDev = process.env.NODE_ENV === 'development'

export default defineNuxtConfig({
  compatibilityDate: '2025-07-15',
  devtools: { enabled: true },
  runtimeConfig: {
    public: {
      adsenseClient: '',
      adsenseSlotBanner: '',
      adsenseSlotSidebar: '',
    },
  },
  css: ['~/assets/css/main.css'],
  vite: {
    plugins: [tailwindcss()],
  },
  modules: [
    'nuxt-gtag',
    'nuxt-security'
  ],
  nitro: {
    preset: 'cloudflare-pages',
    cloudflare: {
      deployConfig: true,
      nodeCompat: true,
    },
  },
  security: {
    nonce: true,
    headers: {
      contentSecurityPolicy: createContentSecurityPolicy(isDev),
      crossOriginEmbedderPolicy: false,
      crossOriginResourcePolicy: 'same-site',
      referrerPolicy: 'no-referrer',
      xContentTypeOptions: 'nosniff',
      xFrameOptions: 'DENY',
    },
    rateLimiter: false,
    xssValidator: false,
  },
  routeRules: {
    '/**': {
      headers: {
        'Cache-Control': 'no-store, no-cache, must-revalidate, max-age=0',
      },
    },
  },
  app: {
    head: {
      htmlAttrs: { lang: 'en' },
      script: [
        {
          key: 'color-scheme-init',
          innerHTML: `(function(){try{var k='psstlink-color-scheme';var s=localStorage.getItem(k);var d=s==='dark'||(s!=='light'&&(s==='system'||!s)&&window.matchMedia('(prefers-color-scheme: dark)').matches);var r=document.documentElement;r.classList.toggle('dark',d);r.style.colorScheme=d?'dark':'light';}catch(e){}})();`,
          type: 'text/javascript',
        },
      ],
      meta: [
        { name: 'robots', content: 'noindex, nofollow' },
        {
          name: 'google-adsense-account',
          content: 'ca-pub-8997834926895804',
        },
      ],
      link: [
        {
          rel: "apple-touch-icon",
          sizes: "180x180",
          href:"/apple-touch-icon.png"
        },
        {
          rel: "icon",
          type: "image/png",
          sizes: "32x32",
          href: "/favicon-32x32.png"
        },
        {
          rel: "icon",
          type: "image/png",
          sizes: "16x16",
          href: "/favicon-16x16.png"
        },
        {
          rel: "manifest",
          href: "/site.webmanifest"
        },
        { rel: 'preconnect', href: 'https://fonts.googleapis.com' },
        {
          rel: 'preconnect',
          href: 'https://fonts.gstatic.com',
          crossorigin: '',
        },
        {
          rel: 'stylesheet',
          href: 'https://fonts.googleapis.com/css2?family=DM+Sans:ital,opsz,wght@0,9..40,400;0,9..40,600;0,9..40,700;0,9..40,800;1,9..40,400&family=JetBrains+Mono:wght@400;500&display=swap',
        },
      ],
    },
  },
  typescript: {
    tsConfig: {
      include: ['../types/**/*.d.ts'],
    },
  },
  gtag: {
    id: 'G-55T77K3SPN'
  },
})
