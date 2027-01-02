<script setup lang="ts">
const effectiveDate = 'January 1, 2026'

useSeoMeta({
  title: 'Privacy Policy — PsstLink',
  description:
    'How PsstLink handles data: no accounts, client-side encryption, one-time links, and what we briefly store on the server.',
})
</script>

<template>
  <div class="space-y-12 lg:space-y-14">
    <section class="space-y-4 text-center lg:text-left">
      <p class="eyebrow">
        Legal, but readable
      </p>
      <h1 class="text-4xl font-extrabold tracking-tight sm:text-5xl">
        Privacy policy
      </h1>
      <p class="text-lg text-ink-muted">
        PsstLink is built to share secrets once, not to build a profile on you.
        This page explains what we see, what we store for a little while, and what
        never touches our servers. Effective
        <time datetime="2026-01-01">{{ effectiveDate }}</time>.
      </p>
    </section>

    <motion-state-panel
      tone="muted"
      title="The short version"
    >
      No accounts. No sale of personal data. Your secret is encrypted in your
      browser before upload; we only hold ciphertext until the link is opened once,
      expires, or gets too many wrong passphrase guesses — then it’s deleted.
      We don’t log secrets, URL hash keys, or passphrases.
    </motion-state-panel>

    <div class="space-y-6">
      <section class="card space-y-3">
        <h2 class="text-lg font-bold">
          Who runs PsstLink
        </h2>
        <p class="text-sm text-ink-muted">
          PsstLink is operated by
          <a
            href="https://albawebstudio.com"
            class="link-accent"
            target="_blank"
            rel="noopener noreferrer"
          >Alba Web Studio, LLC</a>
          (“we,” “us”). The service is hosted at
          <a
            href="https://psstlink.com"
            class="link-accent"
          >psstlink.com</a>.
          Questions about privacy? Open an issue on
          <a
            href="https://github.com/albawebstudio/psstlink"
            class="link-accent"
            target="_blank"
            rel="noopener noreferrer"
          >GitHub</a>
          or contact us through Alba Web Studio — we’d rather answer plainly than
          hide behind legalese.
        </p>
      </section>

      <section class="card space-y-3">
        <h2 class="text-lg font-bold">
          What we don’t collect
        </h2>
        <p class="text-sm text-ink-muted">
          There is no signup, login, or “tell us your email so we can nag you
          later.” We don’t ask for your name, address, or payment details to use the
          core product. We don’t receive:
        </p>
        <ul class="list-inside list-disc space-y-2 text-sm text-ink-muted marker:text-secondary-700">
          <li>Your plaintext secret (passwords, API keys, notes, etc.).</li>
          <li>
            The decryption key in the URL hash (
            <code class="font-mono text-xs">#this-part</code> — browsers don’t send
            fragments to our server on normal requests).
          </li>
          <li>Your optional passphrase — only an encrypted verifier if you turn that on.</li>
          <li>A list of who you shared links with — we’re not that organized.</li>
        </ul>
      </section>

      <section class="card space-y-3">
        <h2 class="text-lg font-bold">
          What we temporarily store
        </h2>
        <p class="text-sm text-ink-muted">
          When you create a one-time link, we save only what’s needed to deliver it
          once. For each secret, that typically includes:
        </p>
        <ul class="list-inside list-disc space-y-2 text-sm text-ink-muted marker:text-secondary-700">
          <li>A random link ID (visible in the path — it’s an identifier, not the secret).</li>
          <li>Encrypted payload data, IVs, and KDF salt (ciphertext and crypto metadata).</li>
          <li>Whether a passphrase is required, plus an encrypted passphrase verifier if so.</li>
          <li>Creation and expiry times, and a failed-guess counter for passphrase-protected links.</li>
        </ul>
        <p class="text-sm text-ink-muted">
          After one successful read, we delete that row. Expired links are purged on a
          schedule; wrong passphrase lockouts can delete early. Nothing here is meant
          for long-term storage — think envelope, not filing cabinet. Details match
          <NuxtLink
            to="/what-to-expect"
            class="link-accent"
          >What to expect</NuxtLink>.
        </p>
      </section>

      <section class="card space-y-3">
        <h2 class="text-lg font-bold">
          How processing works in your browser
        </h2>
        <p class="text-sm text-ink-muted">
          Encryption and decryption run locally with AES-256-GCM before secrets leave
          your device. The server API exchanges ciphertext and metadata; unlocking the
          readable text happens on your machine when you open a link. For a deeper
          security tour, see
          <NuxtLink
            to="/in-good-hands"
            class="link-accent"
          >In good hands?</NuxtLink>.
        </p>
      </section>

      <section class="card space-y-3">
        <h2 class="text-lg font-bold">
          Hosting and infrastructure
        </h2>
        <p class="text-sm text-ink-muted">
          PsstLink runs on
          <a
            href="https://www.cloudflare.com/privacypolicy/"
            class="link-accent"
            target="_blank"
            rel="noopener noreferrer"
          >Cloudflare</a>
          (Pages and D1). Cloudflare processes network traffic as part of hosting and
          security. We don’t control their logging practices; their privacy policy
          applies to that layer.
        </p>
      </section>

      <section class="card space-y-3">
        <h2 class="text-lg font-bold">
          Cookies and local storage
        </h2>
        <p class="text-sm text-ink-muted">
          We use your browser’s
          <strong class="font-semibold text-ink">local storage</strong> to remember
          light vs dark theme (
          <code class="rounded bg-surface-muted px-1 py-0.5 font-mono text-xs">psstlink-color-scheme</code>).
          That stays on your device; we don’t read it server-side.
        </p>
        <p class="text-sm text-ink-muted">
          If ads are enabled on the site, Google AdSense may set cookies or use
          similar technologies as described in
          <a
            href="https://policies.google.com/privacy"
            class="link-accent"
            target="_blank"
            rel="noopener noreferrer"
          >Google’s privacy policy</a>.
          Ads load in separate scripts and iframes; your secret content is not
          inserted into ad requests because we never have the plaintext.
        </p>
      </section>

      <section class="card space-y-3">
        <h2 class="text-lg font-bold">
          AI assistants (MCP)
        </h2>
        <p class="text-sm text-ink-muted">
          The
          <NuxtLink
            to="/connect"
            class="link-accent"
          >MCP connector</NuxtLink>
          lets compatible tools create or inspect links through the same APIs as the
          website. Those requests still never include URL hash keys or plaintext
          secrets in server logs by design. Your assistant provider’s privacy terms
          apply to anything you paste into chat outside of PsstLink.
        </p>
      </section>

      <section class="card space-y-3">
        <h2 class="text-lg font-bold">
          Logs
        </h2>
        <p class="text-sm text-ink-muted">
          We don’t design the app to log secrets, URL fragments, or passphrases.
          Routine hosting may produce minimal operational logs (errors, cleanup job
          counts, etc.). We don’t use those logs to identify users of anonymous
          links — because we don’t have user accounts to attach them to.
        </p>
      </section>

      <section class="card space-y-3">
        <h2 class="text-lg font-bold">
          We don’t sell your data
        </h2>
        <p class="text-sm text-ink-muted">
          We don’t sell personal information in the usual “data broker” sense. There
          isn’t much personal information to sell: no account database, no marketing
          list. If law or a valid legal request ever required disclosure, we’d only
          be able to provide what exists (mostly encrypted blobs and timestamps) —
          not the contents of your secret without the link key, which we don’t have.
        </p>
      </section>

      <section class="card space-y-3">
        <h2 class="text-lg font-bold">
          Children
        </h2>
        <p class="text-sm text-ink-muted">
          PsstLink isn’t directed at children under 13, and we don’t knowingly
          collect personal information from them. The service is for sharing sensitive
          credentials and similar material among people who understand the risks.
        </p>
      </section>

      <section class="card space-y-3">
        <h2 class="text-lg font-bold">
          Changes
        </h2>
        <p class="text-sm text-ink-muted">
          We may update this policy when the product or law changes. We’ll revise the
          effective date at the top. Continued use after an update means you accept the
          revised policy — but we’ll try to keep changes honest and proportional.
        </p>
      </section>
    </div>

    <div class="flex flex-wrap gap-3">
      <NuxtLink
        to="/"
        class="btn-primary"
      >
        Back to sharing
      </NuxtLink>
      <NuxtLink
        to="/what-to-expect"
        class="btn-secondary"
      >
        What to expect
      </NuxtLink>
    </div>
  </div>
</template>