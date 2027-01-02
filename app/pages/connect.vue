<script setup lang="ts">
useSeoMeta({
  title: 'Connect your assistant — PsstLink MCP',
  description:
    'Hook up Cursor, Claude, or any MCP-capable assistant to PsstLink and share secrets without yelling them into chat.',
  robots: 'noindex, nofollow',
})

const tools = [
  {
    name: 'create_secret_link',
    blurb: 'Turn a password or API key into a one-time link (decryption key lives in the #fragment).',
  },
  {
    name: 'check_secret_link',
    blurb: 'Peek at expiry and passphrase requirements without burning the secret.',
  },
  {
    name: 'open_secret_link',
    blurb: 'Recipient mode: open the link once, then the server copy vanishes.',
  },
  {
    name: 'generate_strong_password',
    blurb: 'Spin up a gnarly random password, then ship it via create_secret_link.',
  },
]

const examplePrompts = [
  'Help me send my accountant a password securely.',
  'Make a strong password for the new hire and send it as a one-time link.',
  'I need to get an API key from a client. What’s the safe way?',
]

const mcpEndpoint = computed(() => {
  const origin = import.meta.client
    ? window.location.origin
    : 'https://psstlink.com'
  return `${origin}/mcp`
})

const connectorJson = computed(
  () =>
    JSON.stringify(
      {
        mcpServers: {
          psstlink: {
            url: mcpEndpoint.value,
          },
        },
      },
      null,
      2,
    ),
)

const copied = ref(false)
let copyTimer: ReturnType<typeof setTimeout> | undefined

async function copyConfig() {
  if (!import.meta.client) return
  try {
    await navigator.clipboard.writeText(connectorJson.value)
    copied.value = true
    clearTimeout(copyTimer)
    copyTimer = setTimeout(() => {
      copied.value = false
    }, 2000)
  } catch {
    /* clipboard blocked — user can select manually */
  }
}
</script>

<template>
  <div class="space-y-14 lg:space-y-16">
    <section class="grid gap-10 lg:grid-cols-2 lg:items-center">
      <div class="space-y-4 text-center lg:text-left">
        <p class="eyebrow">
          For humans with helpful robots
        </p>
        <h1 class="text-4xl font-extrabold tracking-tight sm:text-5xl">
          Teach your assistant to psst.
        </h1>
        <p class="text-lg text-ink-muted">
          PsstLink speaks
          <a
            href="https://modelcontextprotocol.io"
            class="link-accent"
            target="_blank"
            rel="noopener noreferrer"
          >MCP</a>
          — so Cursor, Claude Desktop, and other connector-happy tools can create
          one-time secret links for you. No more pasting passwords into the chat
          window like it’s a group DM from 2009.
        </p>
      </div>
      <motion-state-panel
        tone="muted"
        title="Robots welcome"
      >
        <div class="flex items-center gap-4">
          <brand-logo
            variant="square"
            alt="PsstLink MCP"
            :width="56"
            :height="56"
            img-class="h-14 w-14 shrink-0 rounded-2xl border-2 border-ink/10 shadow-brutal-sm"
          />
          <p class="text-sm text-ink-muted">
            Point your client at <code class="font-mono text-xs">/mcp</code> —
            streamable HTTP, stateless, same crypto as the website.
          </p>
        </div>
      </motion-state-panel>
    </section>

    <section class="grid gap-6 lg:grid-cols-2">
      <div class="card space-y-4">
        <h2 class="text-lg font-bold">
          Where to point it
        </h2>
        <p class="text-sm text-ink-muted">
          Streamable HTTP, stateless, living at:
        </p>
        <p
          class="break-all rounded-xl border-2 border-primary-950/12 bg-surface-muted px-3 py-3 font-mono text-sm"
        >
          {{ mcpEndpoint }}
        </p>
        <p class="text-sm text-ink-muted">
          That URL is the machine door. This page is the friendly sign on it.
        </p>
      </div>

      <div class="card space-y-4">
        <h2 class="text-lg font-bold">
          Plug it in
        </h2>
        <p class="text-sm text-ink-muted">
          In your MCP / connector settings, add something like this (names may
          vary by app):
        </p>
        <pre
          class="max-h-48 overflow-x-auto overflow-y-auto rounded-xl border-2 border-primary-950/12 bg-surface-muted p-4 font-mono text-xs leading-relaxed sm:text-sm"
        >{{ connectorJson }}</pre>
        <button
          type="button"
          class="btn-primary"
          @click="copyConfig"
        >
          {{ copied ? 'Copied!' : 'Copy config snippet' }}
        </button>
        <p class="text-xs text-ink-muted">
          Local dev with
          <code class="rounded bg-surface-muted px-1 py-0.5 font-mono ring-1 ring-primary-950/10">pnpm dev:cf</code>?
          Swap the URL for your Wrangler port (often
          <code class="rounded bg-surface-muted px-1 py-0.5 font-mono ring-1 ring-primary-950/10">http://localhost:8788/mcp</code>).
        </p>
      </div>
    </section>

    <section class="card space-y-5">
      <h2 class="text-lg font-bold">
        What your assistant can do
      </h2>
      <ul class="grid gap-4 sm:grid-cols-2">
        <li
          v-for="tool in tools"
          :key="tool.name"
          class="rounded-xl border-2 border-primary-950/8 bg-surface-muted/60 p-4 transition hover:border-primary-950/15"
        >
          <code class="font-mono text-sm font-semibold text-accent">{{ tool.name }}</code>
          <p class="mt-2 text-sm text-ink-muted">
            {{ tool.blurb }}
          </p>
        </li>
      </ul>
      <p class="text-sm text-ink-muted">
        There’s also a
        <code class="font-mono text-xs">secure-sharing-guide</code>
        resource (
        <code class="font-mono text-xs">psstlink://docs/secure-sharing</code>
        ) if your client reads MCP resources — best practices without the
        lecture voice.
      </p>
    </section>

    <section class="card-muted space-y-4">
      <h2 class="text-lg font-bold">
        Things to say out loud
      </h2>
      <p class="text-sm text-ink-muted">
        Once connected, try prompts like:
      </p>
      <ul class="grid gap-3 sm:grid-cols-3">
        <li
          v-for="(prompt, i) in examplePrompts"
          :key="i"
          class="rounded-xl border border-primary-950/10 bg-surface px-4 py-3 text-sm italic text-ink-muted"
        >
          &ldquo;{{ prompt }}&rdquo;
        </li>
      </ul>
      <p class="text-sm text-ink-muted">
        A good assistant creates a link and hands you the URL — not the raw
        secret floating in the thread.
      </p>
    </section>

    <div class="flex flex-wrap gap-3">
      <NuxtLink
        to="/"
        class="btn-secondary"
      >
        Back to the whisper factory
      </NuxtLink>
    </div>
  </div>
</template>