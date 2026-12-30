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
  <div class="space-y-10">
    <div class="space-y-3 text-center sm:text-left">
      <p class="text-sm font-semibold uppercase tracking-wide text-indigo-electric">
        For humans with helpful robots
      </p>
      <h1 class="text-3xl font-extrabold tracking-tight sm:text-4xl">
        Teach your assistant to psst.
      </h1>
      <p class="text-ink-muted">
        PsstLink speaks
        <a
          href="https://modelcontextprotocol.io"
          class="font-medium text-indigo-electric underline decoration-indigo-electric/30 underline-offset-2 hover:decoration-indigo-electric"
          target="_blank"
          rel="noopener noreferrer"
        >MCP</a>
        — so Cursor, Claude Desktop, and other connector-happy tools can create
        one-time secret links for you. No more pasting passwords into the chat
        window like it’s a group DM from 2009.
      </p>
    </div>

    <section
      class="space-y-4 rounded-2xl border-2 border-ink bg-white p-6 shadow-[4px_4px_0_0_#16161D]"
    >
      <h2 class="text-lg font-bold">
        Where to point it
      </h2>
      <p class="text-sm text-ink-muted">
        Streamable HTTP, stateless, living at:
      </p>
      <p
        class="break-all rounded-lg border-2 border-ink/15 bg-canvas px-3 py-3 font-mono text-sm"
      >
        {{ mcpEndpoint }}
      </p>
      <p class="text-sm text-ink-muted">
        That URL is the machine door. This page is the friendly sign on it.
      </p>
    </section>

    <section
      class="space-y-4 rounded-2xl border-2 border-ink bg-white p-6 shadow-[4px_4px_0_0_#16161D]"
    >
      <h2 class="text-lg font-bold">
        Plug it in
      </h2>
      <p class="text-sm text-ink-muted">
        In your MCP / connector settings, add something like this (names may
        vary by app):
      </p>
      <pre
        class="overflow-x-auto rounded-lg border-2 border-ink/15 bg-canvas p-4 font-mono text-xs leading-relaxed sm:text-sm"
      >{{ connectorJson }}</pre>
      <button
        type="button"
        class="rounded-lg border-2 border-ink bg-flame px-5 py-2.5 font-bold text-white shadow-[2px_2px_0_0_#16161D] transition hover:bg-flame-dark focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-electric"
        @click="copyConfig"
      >
        {{ copied ? 'Copied!' : 'Copy config snippet' }}
      </button>
      <p class="text-xs text-ink-muted">
        Local dev with
        <code class="rounded bg-canvas px-1 py-0.5 font-mono">pnpm dev:cf</code>?
        Swap the URL for your Wrangler port (often
        <code class="rounded bg-canvas px-1 py-0.5 font-mono">http://localhost:8788/mcp</code>).
      </p>
    </section>

    <section
      class="space-y-4 rounded-2xl border-2 border-ink bg-white p-6 shadow-[4px_4px_0_0_#16161D]"
    >
      <h2 class="text-lg font-bold">
        What your assistant can do
      </h2>
      <ul class="space-y-3">
        <li
          v-for="tool in tools"
          :key="tool.name"
          class="rounded-lg border border-ink/10 bg-canvas/80 px-4 py-3"
        >
          <code class="font-mono text-sm font-semibold text-indigo-electric">{{ tool.name }}</code>
          <p class="mt-1 text-sm text-ink-muted">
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

    <section
      class="space-y-4 rounded-2xl border-2 border-dashed border-ink/25 bg-canvas/50 p-6"
    >
      <h2 class="text-lg font-bold">
        Things to say out loud
      </h2>
      <p class="text-sm text-ink-muted">
        Once connected, try prompts like:
      </p>
      <ul class="list-inside list-disc space-y-2 text-sm">
        <li
          v-for="(prompt, i) in examplePrompts"
          :key="i"
          class="text-ink-muted marker:text-flame"
        >
          <span class="italic">&ldquo;{{ prompt }}&rdquo;</span>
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
        class="rounded-lg border-2 border-ink bg-white px-5 py-2.5 font-semibold shadow-[2px_2px_0_0_#16161D] transition hover:bg-canvas focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-flame"
      >
        Back to the whisper factory
      </NuxtLink>
    </div>
  </div>
</template>