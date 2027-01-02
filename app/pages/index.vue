<script setup lang="ts">
import { encryptSecretForUpload, generateLinkKey } from '~/utils/crypto'

useSeoMeta({
  title: 'PsstLink — Share a secret. One link, then gone.',
  robots: 'noindex, nofollow',
})

const secret = ref('')
const expiration = ref('1h')
const passphrase = ref('')
const showPassphraseField = ref(false)
const showPassphrase = ref(false)
const loading = ref(false)
const error = ref('')
const shareUrl = ref('')
const expiresAt = ref(0)
const createdWithPassphrase = ref(false)

const expirationOptions = [
  { value: '30m', label: '30 minutes' },
  { value: '1h', label: '1 hour' },
  { value: '4h', label: '4 hours' },
  { value: '1d', label: '1 day' },
  { value: '3d', label: '3 days' },
  { value: '7d', label: '7 days' },
]

const highlights = [
  {
    title: 'One view, then gone',
    body: 'After a successful read, the server copy deletes itself — no replay links hiding in old threads.',
    accent: 'secondary',
  },
  {
    title: 'Encrypted before upload',
    body: 'AES-256-GCM in your browser. The decryption key stays in the URL hash, off the wire.',
    accent: 'primary',
  },
  {
    title: 'Zero accounts',
    body: 'No signup, no password database, no “we’ll email you when someone peeked.”',
    accent: 'secondary',
  },
]

const copied = ref(false)
let copyTimer: ReturnType<typeof setTimeout> | undefined

const expiresLabel = computed(() => {
  if (!expiresAt.value) return ''
  return new Date(expiresAt.value * 1000).toLocaleString()
})

async function onSubmit() {
  error.value = ''
  const trimmed = secret.value.trim()
  if (!trimmed) {
    error.value = 'Paste something worth sharing before you hit send.'
    return
  }

  loading.value = true
  try {
    const linkKey = generateLinkKey()
    const encrypted = await encryptSecretForUpload(
      trimmed,
      linkKey,
      passphrase.value || undefined,
    )

    const { id, expiresAt: exp } = await $fetch<{ id: string; expiresAt: number }>(
      '/api/secrets',
      {
        method: 'POST',
        body: {
          ciphertext: encrypted.ciphertext,
          clientIv: encrypted.clientIv,
          kdfSalt: encrypted.kdfSalt,
          passphraseVerifier: encrypted.passphraseVerifier,
          expiration: expiration.value,
        },
      },
    )

    const origin = import.meta.client
      ? window.location.origin
      : 'https://psstlink.com'
    shareUrl.value = `${origin}/s/${id}#${linkKey}`
    expiresAt.value = exp
    createdWithPassphrase.value = Boolean(passphrase.value)
    secret.value = ''
    clearPassphraseField()
  } catch {
    error.value = 'Could not create your link. Try again in a moment.'
  } finally {
    loading.value = false
  }
}

async function copyLink() {
  if (!shareUrl.value || !import.meta.client) return
  try {
    await navigator.clipboard.writeText(shareUrl.value)
    copied.value = true
    clearTimeout(copyTimer)
    copyTimer = setTimeout(() => {
      copied.value = false
    }, 2000)
  } catch {
    error.value = 'Copy failed — select the link and copy manually.'
  }
}

function clearPassphraseField() {
  showPassphraseField.value = false
  passphrase.value = ''
  showPassphrase.value = false
}

function reset() {
  shareUrl.value = ''
  expiresAt.value = 0
  createdWithPassphrase.value = false
  clearPassphraseField()
  error.value = ''
  copied.value = false
}
</script>

<template>
  <div class="space-y-14 lg:space-y-20">
    <section class="grid items-start gap-10 lg:grid-cols-2 lg:gap-14">
      <div class="space-y-5 text-center lg:text-left">
        <div class="flex justify-center lg:justify-start">
          <div
            class="inline-flex items-center gap-2 rounded-full border-2 border-ink/10 bg-surface px-3 py-1.5 shadow-brutal-sm"
          >
            <brand-logo
              variant="square"
              decorative
              :width="28"
              :height="28"
              img-class="h-7 w-7 rounded-lg"
            />
            <span class="text-sm font-semibold text-ink-muted">Whisper booth for sensitive stuff</span>
          </div>
        </div>
        <h1 class="text-4xl font-extrabold tracking-tight text-ink sm:text-5xl">
          Psst&hellip; here&rsquo;s a one-time link.
        </h1>
        <p class="text-lg prose-muted">
          Whisper passwords, API keys, and other sensitive stuff — one link, one
          view, no trail left in chat history.
          <NuxtLink
            to="/in-good-hands"
            class="link-accent"
          >
            In good hands?
          </NuxtLink>
        </p>
        <div class="flex flex-wrap justify-center gap-3 lg:justify-start">
          <NuxtLink
            to="/what-to-expect"
            class="btn-secondary text-sm"
          >
            How it works
          </NuxtLink>
          <NuxtLink
            to="/connect"
            class="btn-secondary text-sm"
          >
            Connect AI
          </NuxtLink>
        </div>
      </div>

      <div class="w-full min-w-0">
        <div
          v-if="shareUrl"
          class="card space-y-5"
        >
          <p class="font-semibold text-ink">
            Easy now — this link works once. After that, it deletes itself.
          </p>
          <p
            class="break-all rounded-xl border-2 border-primary-950/12 bg-surface-muted px-3 py-3 font-mono text-sm"
          >
            {{ shareUrl }}
          </p>
          <div class="flex flex-wrap gap-3">
            <button
              type="button"
              class="btn-primary"
              @click="copyLink"
            >
              {{ copied ? 'Copied!' : 'Copy link' }}
            </button>
            <button
              type="button"
              class="btn-secondary"
              @click="reset"
            >
              Share another psst
            </button>
          </div>
          <p class="text-sm text-ink-muted">
            Expires {{ expiresLabel }}
            <span v-if="createdWithPassphrase">
              · Passphrase required to open
            </span>
          </p>
        </div>

        <form
          v-else
          class="card space-y-5"
          @submit.prevent="onSubmit"
        >
          <motion-label for="secret">
            Your secret
          </motion-label>
          <textarea
            id="secret"
            v-model="secret"
            rows="8"
            autocomplete="off"
            spellcheck="false"
            class="input-field resize-y font-mono text-sm"
            placeholder="Paste your password, API key, or top-secret guacamole recipe..."
          />

          <motion-field class="max-w-sm">
            <motion-label for="expiration">
              Link expires
            </motion-label>
            <select
              id="expiration"
              v-model="expiration"
              class="input-field font-medium"
            >
              <option
                v-for="opt in expirationOptions"
                :key="opt.value"
                :value="opt.value"
              >
                {{ opt.label }}
              </option>
            </select>
          </motion-field>

          <motion-field v-if="showPassphraseField">
            <motion-label for="passphrase">
              Passphrase
            </motion-label>
            <p class="mb-2 text-sm text-ink-muted">
              Send the link one way (email, Slack) and tell them this passphrase
              another (text, call, Signal). They need both to open the secret; we
              only store a verifier, not the words themselves. Three wrong guesses
              destroy the link.
            </p>
            <motion-input-with-toggle
              id="passphrase"
              v-model:visible="showPassphrase"
              v-model="passphrase"
            />
            <button
              type="button"
              class="mt-2 text-sm font-medium text-ink-muted underline decoration-primary-950/25 underline-offset-2 hover:text-ink focus-ring"
              @click="clearPassphraseField"
            >
              Remove passphrase
            </button>
          </motion-field>
          <p v-else>
            <button
              type="button"
              class="link-accent text-sm"
              @click="showPassphraseField = true"
            >
              Add a passphrase
            </button>
          </p>

          <p
            v-if="error"
            class="text-sm font-semibold text-secondary-800"
            role="alert"
          >
            {{ error }}
          </p>

          <button
            type="submit"
            :disabled="loading"
            class="btn-primary w-full sm:w-auto"
          >
            {{ loading ? 'Almost ready…' : 'Create psst link' }}
          </button>
        </form>
      </div>
    </section>

    <section
      aria-labelledby="highlights-heading"
      class="section-pad-tight -mx-4 rounded-3xl bg-surface px-4 sm:-mx-6 sm:px-6 lg:-mx-8 lg:px-8"
    >
      <h2
        id="highlights-heading"
        class="mb-8 text-center text-2xl font-bold tracking-tight lg:text-left"
      >
        Built for quick, careful handoffs
      </h2>
      <ul class="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        <li
          v-for="item in highlights"
          :key="item.title"
          class="card-interactive flex flex-col gap-2"
        >
          <span
            class="w-fit rounded-lg px-2 py-0.5 text-xs font-bold uppercase tracking-wide"
            :class="
              item.accent === 'secondary'
                ? 'bg-secondary-100 text-secondary-900'
                : 'bg-accent-soft text-primary-800'
            "
          >
            {{ item.title.split(',')[0] }}
          </span>
          <h3 class="text-lg font-bold">
            {{ item.title }}
          </h3>
          <p class="text-sm text-ink-muted">
            {{ item.body }}
          </p>
        </li>
      </ul>
    </section>

    <section
      class="card-muted flex flex-col items-center gap-4 text-center sm:flex-row sm:text-left"
    >
      <brand-logo
        variant="square"
        decorative
        :width="56"
        :height="56"
        img-class="h-14 w-14 shrink-0 rounded-2xl border-2 border-ink/10 shadow-brutal-sm"
      />
      <div class="flex-1 space-y-2">
        <p class="font-bold text-ink">
          Still nervous? Fair.
        </p>
        <p class="text-sm text-ink-muted">
          Walk through encryption, burn-after-read, and how to verify in DevTools —
          jokes included.
        </p>
      </div>
      <NuxtLink
        to="/in-good-hands"
        class="btn-primary shrink-0"
      >
        Security tour
      </NuxtLink>
    </section>
  </div>
</template>