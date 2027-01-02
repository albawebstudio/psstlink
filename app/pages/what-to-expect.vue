<script setup lang="ts">
useSeoMeta({
  title: 'What to Expect — How PsstLink works',
  description:
    'Under the hood: client-side encryption, one-time links, optional passphrases, and the honest limits of a zero-account secret sharer.',
})
</script>

<template>
  <div class="space-y-14 lg:space-y-16">
    <section class="grid gap-8 lg:grid-cols-2 lg:items-end">
      <div class="space-y-4 text-center lg:text-left">
        <p class="eyebrow">
          Under the hood
        </p>
        <h1 class="text-4xl font-extrabold tracking-tight sm:text-5xl">
          What to expect
        </h1>
        <p class="text-lg text-ink-muted">
          PsstLink is a one-time whisper booth: you encrypt a secret in your
          browser, we stash the scrambled version, and the only key rides along in
          the URL hash (<code class="rounded bg-surface px-1 py-0.5 font-mono text-xs ring-1 ring-primary-950/10">#like-this</code>).
          No accounts, no “forgot password,” no awkward follow-up email. Here’s
          the tour — no velvet rope, we promise.
        </p>
      </div>
      <div class="card flex items-center gap-4">
        <brand-logo
          variant="square"
          alt="PsstLink"
          :width="64"
          :height="64"
          img-class="h-16 w-16 shrink-0 rounded-2xl border-2 border-ink/10 shadow-brutal-sm"
        />
        <dl class="space-y-1 text-sm">
          <div class="flex justify-between gap-4">
            <dt class="font-semibold text-ink-muted">
              Accounts
            </dt>
            <dd class="font-bold text-ink">
              None
            </dd>
          </div>
          <div class="flex justify-between gap-4">
            <dt class="font-semibold text-ink-muted">
              Views per link
            </dt>
            <dd class="font-bold text-secondary-800">
              One
            </dd>
          </div>
          <div class="flex justify-between gap-4">
            <dt class="font-semibold text-ink-muted">
              Key location
            </dt>
            <dd class="font-bold text-accent">
              URL #hash
            </dd>
          </div>
        </dl>
      </div>
    </section>

    <div class="grid gap-6 lg:grid-cols-2">
      <section class="card space-y-4">
        <h2 class="text-lg font-bold">
          🔐 The security flavor
        </h2>
        <ul class="list-inside list-disc space-y-2 text-sm text-ink-muted marker:text-secondary-700">
          <li>
            <strong class="font-semibold text-ink">Your browser does the heavy lifting.</strong>
            Secrets are encrypted with AES-256-GCM before they ever leave your
            device. The server only ever sees ciphertext — never your plaintext
            password, API key, or guacamole feud.
          </li>
          <li>
            <strong class="font-semibold text-ink">The link key stays off the wire.</strong>
            The decryption key lives in the URL <em>fragment</em> (the part after
            <code class="font-mono text-xs">#</code>). Browsers don’t send fragments
            to servers in normal requests, so we literally never receive the key.
          </li>
          <li>
            <strong class="font-semibold text-ink">Keys are stretched, not sprinkled.</strong>
            We derive encryption keys with PBKDF2 (SHA-256, 600,000 iterations)
            so guessing is slow and sad for attackers.
          </li>
          <li>
            <strong class="font-semibold text-ink">Double-wrapped at rest.</strong>
            What we store in the database gets another AES-GCM layer keyed with
            HKDF from a server secret — defense in depth if someone ever peeked at
            the disk (they shouldn’t; still, belts and suspenders).
          </li>
          <li>
            <strong class="font-semibold text-ink">No secret confetti in logs.</strong>
            We don’t log secrets, URL fragments, or passphrases. CSP and other
            headers try to keep the page from doing sketchy things.
          </li>
        </ul>
      </section>

      <section class="card space-y-4">
        <h2 class="text-lg font-bold">
          🔥 One view, then poof
        </h2>
        <p class="text-sm text-ink-muted">
          When someone opens the link and successfully unlocks the secret, we
          <strong class="font-semibold text-ink">hard-delete</strong> that row from
          our database right away. No soft delete, no recycle bin, no “oops open
          it again.” First successful read wins; everyone else gets a polite
          “already gone” vibe.
        </p>
        <p class="text-sm text-ink-muted">
          Links also evaporate when they hit their expiry time (you pick 30 minutes
          up to 7 days), or if someone burns through too many wrong passphrase
          guesses (see below). A background janitor sweeps expired secrets every few
          minutes so dusty links don’t hang around forever.
        </p>
      </section>

      <section class="card space-y-4 lg:col-span-2">
        <div class="grid gap-6 lg:grid-cols-2">
          <div class="space-y-4">
            <h2 class="text-lg font-bold">
              🗝️ Passphrase — the side channel handshake
            </h2>
            <p class="text-sm text-ink-muted">
              Optional, but lovely for spicy secrets. Think of the link as the locked
              box and the passphrase as the verbal password you whisper on a
              <em>different</em> channel.
            </p>
            <ul class="list-inside list-disc space-y-2 text-sm text-ink-muted marker:text-accent">
              <li>
                Send the <strong class="font-semibold text-ink">full URL</strong> (including
                <code class="font-mono text-xs">#...</code>) by email, Slack, SMS — your
                pick.
              </li>
              <li>
                Text or call (or Signal, or carrier pigeon) the <strong class="font-semibold text-ink">passphrase separately</strong>.
                If an attacker only snags one channel, they still can’t open the box.
              </li>
              <li>
                We only store a verifier — not the passphrase itself — so we can check
                “yep, that’s the one” without learning your words.
              </li>
              <li>
                Three wrong guesses and the link <strong class="font-semibold text-ink">self-destructs</strong>
                to slow brute force. Typo carefully.
              </li>
            </ul>
          </div>
          <div class="space-y-4">
            <h2 class="text-lg font-bold">
              📦 What we actually store
            </h2>
            <p class="text-sm text-ink-muted">
              For each secret, roughly:
            </p>
            <ul class="list-inside list-disc space-y-2 text-sm text-ink-muted marker:text-secondary-700">
              <li>A random secret ID (in the path — not the link key).</li>
              <li>Encrypted payload blobs, IVs, and KDF salt (needed to decrypt on the client).</li>
              <li>Whether a passphrase is required, plus an encrypted passphrase verifier if so.</li>
              <li>Created / expiry timestamps and a failed-guess counter.</li>
            </ul>
            <p class="text-sm text-ink-muted">
              We do <strong class="font-semibold text-ink">not</strong> store your
              plaintext secret, the link key from the hash, your passphrase, or who you
              are — because we never asked and don’t want to know.
            </p>
          </div>
        </div>
      </section>
    </div>

    <section class="card-muted space-y-4">
      <h2 class="text-lg font-bold">
        🧯 Honest limits (a.k.a. read this before you ship nuclear codes)
      </h2>
      <ul class="grid gap-3 sm:grid-cols-2">
        <li class="rounded-xl border border-primary-950/10 bg-surface/80 px-4 py-3 text-sm text-ink-muted marker:text-secondary-700">
          <strong class="font-semibold text-ink">We’re a link, not a vault.</strong>
          Paste, recipient reads once, everyone moves on. Not long-term storage.
        </li>
        <li class="rounded-xl border border-primary-950/10 bg-surface/80 px-4 py-3 text-sm text-ink-muted">
          <strong class="font-semibold text-ink">Size cap:</strong> about 64&nbsp;KB of secret per link —
          plenty for keys and passwords, not for your novel.
        </li>
        <li class="rounded-xl border border-primary-950/10 bg-surface/80 px-4 py-3 text-sm text-ink-muted">
          <strong class="font-semibold text-ink">Trust your endpoints.</strong>
          Malware, shoulder surfers, compromised browsers, or screenshot-happy
          coworkers can still ruin your day. We can’t fix humanity.
        </li>
        <li class="rounded-xl border border-primary-950/10 bg-surface/80 px-4 py-3 text-sm text-ink-muted">
          <strong class="font-semibold text-ink">Share the whole URL.</strong>
          Drop the <code class="font-mono text-xs">#key</code> and the ciphertext
          is useless noise. Copy-paste generously.
        </li>
        <li class="rounded-xl border border-primary-950/10 bg-surface/80 px-4 py-3 text-sm text-ink-muted">
          <strong class="font-semibold text-ink">Hosted on the edge.</strong>
          Cloudflare Pages + D1 — fast, but still “someone else’s computers.”
          Judge your threat model accordingly.
        </li>
        <li class="rounded-xl border border-primary-950/10 bg-surface/80 px-4 py-3 text-sm text-ink-muted">
          <strong class="font-semibold text-ink">Free tier, real world.</strong>
          Ads may appear; they shouldn’t see your secret (it never hits our HTML
          until <em>you</em> decrypt it locally).
        </li>
        <li class="rounded-xl border border-primary-950/10 bg-surface/80 px-4 py-3 text-sm text-ink-muted sm:col-span-2">
          <strong class="font-semibold text-ink">Recipients can leak it.</strong>
          After one view, our copy is ash — but they could forward what they read.
          That’s social engineering, not a bug.
        </li>
      </ul>
    </section>

    <p class="text-center text-sm text-ink-muted sm:text-left">
      Safety-minded?
      <NuxtLink
        to="/in-good-hands"
        class="link-accent"
      >
        In good hands?
      </NuxtLink>
      walks through the same ideas with a security lens.
    </p>

    <motion-state-panel
      tone="muted"
      title="TL;DR"
    >
      Encrypt locally → key in the hash → one successful open → row deleted → optional
      passphrase on another channel → we store ciphertext, not secrets → don’t use us
      as your password manager’s retirement plan.
    </motion-state-panel>

    <div class="flex flex-wrap gap-3">
      <NuxtLink
        to="/"
        class="btn-primary"
      >
        Create a psst link
      </NuxtLink>
      <NuxtLink
        to="/connect"
        class="btn-secondary"
      >
        Connect your AI
      </NuxtLink>
    </div>
  </div>
</template>