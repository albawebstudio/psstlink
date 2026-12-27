<script setup lang="ts">
import {
  decryptSecretFromBurnResponse,
  derivePassphraseVerifier,
} from '~/utils/crypto'

const route = useRoute()
const slipId = computed(() => String(route.params.id ?? ''))

useSeoMeta({
  title: 'Open psst link — PsstLink',
  robots: 'noindex, nofollow',
})

type ViewState =
  | 'loading'
  | 'no-key'
  | 'gone'
  | 'confirm'
  | 'revealed'
  | 'auth-failed'
  | 'burned-attempts'

const state = ref<ViewState>('loading')
const requiresPassphrase = ref(false)
const kdfSalt = ref('')
const expiresAt = ref(0)
const passphrase = ref('')
const showPassphrase = ref(false)
const plaintext = ref('')
const errorNote = ref('')
const copied = ref(false)

const linkKey = ref('')
let copyTimer: ReturnType<typeof setTimeout> | undefined

const expiresLabel = computed(() => {
  if (!expiresAt.value) return ''
  return new Date(expiresAt.value * 1000).toLocaleString()
})

function readHashKey() {
  if (!import.meta.client) return ''
  const hash = window.location.hash
  if (!hash || hash.length < 2) return ''
  return decodeURIComponent(hash.slice(1))
}

onMounted(async () => {
  linkKey.value = readHashKey()
  if (!linkKey.value) {
    state.value = 'no-key'
    return
  }

  try {
    const meta = await $fetch<{
      requiresPassphrase: boolean
      expiresAt: number
      kdfSalt: string
    }>(`/api/slips/${slipId.value}/meta`)
    requiresPassphrase.value = meta.requiresPassphrase
    expiresAt.value = meta.expiresAt
    kdfSalt.value = meta.kdfSalt
    state.value = 'confirm'
  } catch {
    state.value = 'gone'
  }
})

async function revealAndBurn() {
  errorNote.value = ''

  try {
    const body: { passphraseVerifier?: string } = {}
    if (requiresPassphrase.value) {
      if (!passphrase.value) {
        errorNote.value = 'Passphrase required.'
        return
      }
      body.passphraseVerifier = await derivePassphraseVerifier(
        linkKey.value,
        passphrase.value,
        kdfSalt.value,
      )
    }

    const burn = await $fetch<{
      ciphertext: string
      clientIv: string
      kdfSalt: string
    }>(`/api/slips/${slipId.value}/burn`, {
      method: 'POST',
      body,
    })

    plaintext.value = await decryptSecretFromBurnResponse(
      burn.ciphertext,
      burn.clientIv,
      burn.kdfSalt,
      linkKey.value,
      requiresPassphrase.value ? passphrase.value : undefined,
    )
    passphrase.value = ''
    state.value = 'revealed'
  } catch (err: unknown) {
    const status =
      err && typeof err === 'object' && 'statusCode' in err
        ? (err as { statusCode?: number }).statusCode
        : undefined
    if (status === 401) {
      state.value = 'auth-failed'
      errorNote.value = 'Wrong passphrase. Try again (limited attempts).'
      return
    }
    if (status === 410) {
      state.value = 'burned-attempts'
      return
    }
    state.value = 'gone'
  }
}

async function copySecret() {
  if (!plaintext.value || !import.meta.client) return
  try {
    await navigator.clipboard.writeText(plaintext.value)
    copied.value = true
    clearTimeout(copyTimer)
    copyTimer = setTimeout(() => {
      copied.value = false
    }, 2000)
  } catch {
    errorNote.value = 'Copy failed — select the text and copy manually.'
  }
}
</script>

<template>
  <div class="space-y-6">
    <motion-state-panel
      v-if="state === 'loading'"
      title="Checking your link…"
    />

    <motion-state-panel
      v-else-if="state === 'no-key'"
      title="This link is missing its key"
      tone="warn"
    >
      The secret part of the URL should live after the
      <code class="font-mono">#</code> — ask the sender for the full link.
    </motion-state-panel>

    <motion-state-panel
      v-else-if="state === 'gone' || state === 'burned-attempts'"
      title="This link went quiet"
      tone="muted"
    >
      Already opened, expired, or never existed — nothing to see here.
    </motion-state-panel>

    <div
      v-else-if="state === 'confirm' || state === 'auth-failed'"
      class="space-y-5 rounded-2xl border-2 border-ink bg-white p-6 shadow-[4px_4px_0_0_#16161D]"
    >
      <h1 class="text-2xl font-bold">
        Someone sent you a psst link
      </h1>
      <p class="text-ink-muted">
        Ready to peek? It opens once, then we delete it for good.
      </p>
      <p class="text-sm text-indigo-electric">
        Expires {{ expiresLabel }}
      </p>

      <motion-field v-if="requiresPassphrase">
        <motion-label for="open-passphrase">
          Passphrase
        </motion-label>
        <motion-input-with-toggle
          id="open-passphrase"
          v-model:visible="showPassphrase"
          v-model="passphrase"
        />
      </motion-field>

      <p
        v-if="errorNote"
        class="text-sm font-medium text-flame"
        role="alert"
      >
        {{ errorNote }}
      </p>

      <button
        type="button"
        class="w-full rounded-lg border-2 border-ink bg-indigo-electric px-5 py-3 font-bold text-white shadow-[3px_3px_0_0_#16161D] transition hover:bg-indigo-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-flame sm:w-auto"
        @click="revealAndBurn"
      >
        Open link
      </button>
    </div>

    <div
      v-else-if="state === 'revealed'"
      class="space-y-5"
    >
      <motion-state-panel
        title="Gone from our servers"
        tone="success"
      >
        This link was permanently deleted. It won&rsquo;t open again.
      </motion-state-panel>

      <motion-field>
        <motion-label>Your secret</motion-label>
        <pre
          class="max-h-80 overflow-auto whitespace-pre-wrap break-all rounded-lg border-2 border-ink/20 bg-canvas p-4 font-mono text-sm"
        >{{ plaintext }}</pre>
      </motion-field>

      <button
        type="button"
        class="rounded-lg border-2 border-ink bg-flame px-5 py-2.5 font-bold text-white shadow-[2px_2px_0_0_#16161D] hover:bg-flame-dark focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-electric"
        @click="copySecret"
      >
        {{ copied ? 'Copied!' : 'Copy secret' }}
      </button>
    </div>
  </div>
</template>