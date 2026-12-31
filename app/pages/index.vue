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
      '/api/slips',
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
  <div class="space-y-8">
    <div class="space-y-3 text-center sm:text-left">
      <h1 class="text-3xl font-extrabold tracking-tight sm:text-4xl">
        Psst&hellip; here&rsquo;s a one-time link.
      </h1>
      <p class="text-ink-muted">
        Whisper passwords, API keys, and other sensitive stuff — one link, one
        view, no trail left in chat history.
        <NuxtLink
          to="/in-good-hands"
          class="font-medium text-indigo-electric underline decoration-indigo-electric/30 underline-offset-2 hover:decoration-indigo-electric"
        >
          In good hands?
        </NuxtLink>
      </p>
    </div>

    <div
      v-if="shareUrl"
      class="space-y-5 rounded-2xl border-2 border-ink bg-white p-6 shadow-[4px_4px_0_0_#16161D]"
    >
      <p class="font-medium">
        Easy now — this link works once. After that, it deletes itself.
      </p>
      <p
        class="break-all rounded-lg border-2 border-ink/15 bg-canvas px-3 py-3 font-mono text-sm"
      >
        {{ shareUrl }}
      </p>
      <div class="flex flex-wrap gap-3">
        <button
          type="button"
          class="rounded-lg border-2 border-ink bg-flame px-5 py-2.5 font-bold text-white shadow-[2px_2px_0_0_#16161D] transition hover:bg-flame-dark focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-electric"
          @click="copyLink"
        >
          {{ copied ? 'Copied!' : 'Copy link' }}
        </button>
        <button
          type="button"
          class="rounded-lg border-2 border-ink bg-white px-5 py-2.5 font-semibold shadow-[2px_2px_0_0_#16161D] hover:bg-canvas focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-flame"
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
      class="space-y-5 rounded-2xl border-2 border-ink bg-white p-6 shadow-[4px_4px_0_0_#16161D]"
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
        class="w-full resize-y rounded-lg border-2 border-ink/20 bg-canvas px-3 py-3 font-mono text-sm outline-none focus:border-indigo-electric focus:ring-2 focus:ring-indigo-electric/30"
        placeholder="Paste your password, API key, or top-secret guacamole recipe..."
      />

      <motion-field class="max-w-sm">
        <motion-label for="expiration">
          Link expires
        </motion-label>
        <select
          id="expiration"
          v-model="expiration"
          class="w-full rounded-lg border-2 border-ink/20 bg-canvas px-3 py-2.5 font-medium outline-none focus:border-indigo-electric focus:ring-2 focus:ring-indigo-electric/30"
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
          class="mt-2 text-sm font-medium text-ink-muted underline decoration-ink-muted/40 underline-offset-2 hover:text-ink hover:decoration-ink/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-flame"
          @click="clearPassphraseField"
        >
          Remove passphrase
        </button>
      </motion-field>
      <p v-else>
        <button
          type="button"
          class="font-medium text-indigo-electric underline decoration-indigo-electric/30 underline-offset-2 hover:decoration-indigo-electric focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-flame"
          @click="showPassphraseField = true"
        >
          Add a passphrase
        </button>
      </p>

      <p
        v-if="error"
        class="text-sm font-medium text-flame"
        role="alert"
      >
        {{ error }}
      </p>

      <button
        type="submit"
        :disabled="loading"
        class="w-full rounded-lg border-2 border-ink bg-flame px-5 py-3 font-bold text-white shadow-[3px_3px_0_0_#16161D] transition hover:bg-flame-dark disabled:cursor-not-allowed disabled:opacity-60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-electric sm:w-auto"
      >
        {{ loading ? 'Almost ready…' : 'Create psst link' }}
      </button>
    </form>
  </div>
</template>