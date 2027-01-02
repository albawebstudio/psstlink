<script setup lang="ts">
useSeoMeta({
  title: 'In good hands? — PsstLink security',
  description:
    'Is PsstLink safe? A light tour of encryption, one-time burns, passphrases, and how to verify it yourself.',
})
</script>

<template>
  <div class="space-y-14 lg:space-y-16">
    <section class="grid gap-10 lg:grid-cols-[1fr_auto] lg:items-center">
      <div class="space-y-4 text-center lg:text-left">
        <p class="eyebrow">
          Security, sans scare tactics
        </p>
        <h1 class="text-4xl font-extrabold tracking-tight sm:text-5xl">
          In good hands?
        </h1>
        <p class="text-lg text-ink-muted">
          You’re about to trust a stranger on the internet with something
          sensitive. Rude, but relatable. PsstLink is built so we
          <em>can’t</em> read your secret even if we wanted to: encryption
          happens in your browser, the key stays in the URL hash, and the server
          copy deletes itself after one successful peek. Here’s the safety story —
          jokes included, jargon optional.
        </p>
      </div>
      <div class="mx-auto w-full max-w-sm lg:mx-0">
        <motion-state-panel
          tone="success"
          title="Good hands badge"
        >
          <div class="flex items-start gap-3">
            <brand-logo
              variant="square"
              alt="PsstLink"
              :width="48"
              :height="48"
              img-class="h-12 w-12 shrink-0 rounded-xl border-2 border-ink/10"
            />
            <p class="text-sm">
              Encrypt locally · key in the hash · one view burn · optional passphrase on another channel.
            </p>
          </div>
        </motion-state-panel>
      </div>
    </section>

    <div class="grid gap-6 lg:grid-cols-2">
      <section class="card space-y-4">
        <h2 class="text-lg font-bold">
          Can anyone sneak a peek?
        </h2>
        <p class="text-sm text-ink-muted">
          Random internet lurker with only our database? They get AES-GCM
          ciphertext and metadata — not your password, not your API key, not your
          “here’s the Wi‑Fi” note. Your browser encrypts with AES-256-GCM
          <strong class="font-semibold text-ink">before</strong> upload.
        </p>
        <p class="text-sm text-ink-muted">
          The decryption key lives in the URL fragment (
          <code class="rounded bg-surface-muted px-1 py-0.5 font-mono text-xs">#this-part</code>). Normal HTTP requests
          don’t send fragments to servers, so we never receive the link key. Keys
          are stretched with PBKDF2 (SHA-256, 600,000 iterations). What sits in
          D1 gets a second AES-GCM envelope keyed with HKDF + a server secret —
          belts, suspenders, and a cautious fanny pack.
        </p>
        <p class="text-sm text-ink-muted">
          Someone who steals the <em>full</em> link (hash included) before it’s
          opened could beat the recipient to the punch — that’s why timing and
          optional passphrases matter. We also don’t log secrets, hash keys, or
          passphrases, and the site ships with strict CSP-style headers to reduce
          cheesy script nonsense.
        </p>
        <p class="text-sm text-ink-muted">
          We <em>can’t</em> promise your laptop isn’t haunted by malware or that
          Dave from finance isn’t reading over your shoulder. Endpoint safety is
          still on you.
        </p>
      </section>

      <section class="card space-y-4">
        <h2 class="text-lg font-bold">
          What happens after the big reveal?
        </h2>
        <p class="text-sm text-ink-muted">
          Security isn’t just encryption — it’s <em>not keeping stuff forever</em>.
          When someone opens the link and decrypts successfully, we
          <strong class="font-semibold text-ink">hard-delete</strong> that secret
          immediately. No archive, no “restore from backup,” no second helping for
          the curious intern.
        </p>
        <p class="text-sm text-ink-muted">
          Unopened links still expire (30 minutes to 7 days — sender’s choice). A
          cleanup worker sweeps the expired ones every few minutes. Three failed
          passphrase attempts? Same fate: link incinerated, attackers sent to go
          touch grass. Less data hanging around means less to steal later.
        </p>
      </section>

      <section class="card space-y-4">
        <h2 class="text-lg font-bold">
          Oops, wrong person!
        </h2>
        <p class="text-sm text-ink-muted">
          There’s no recall button. If you pasted the link into the wrong Slack
          channel, your best moves are: send a new link to the right person, hope
          the wrong human doesn’t click, and mentally prepare a tasteful apology
          email.
        </p>
        <p class="text-sm text-ink-muted">
          That’s where an optional <strong class="font-semibold text-ink">passphrase</strong>
          earns its lunch: share the URL on one channel, the passphrase on another
          (call, text, Signal — not the same thread). We store only an encrypted
          verifier so we can confirm “yep, correct words” without ever learning
          the passphrase itself. Brute force gets three swings; then the link
          self-destructs.
        </p>
        <p class="text-sm text-ink-muted">
          If the wrong person already opened it, cryptography can’t un-ring that
          bell — they saw what they saw. Our copy is gone, but they could still
          screenshot or forward. Pick recipients like you pick karaoke songs:
          carefully.
        </p>
      </section>

      <section class="card space-y-4">
        <h2 class="text-lg font-bold">
          I got a link. Now what?
        </h2>
        <p class="text-sm text-ink-muted">
          Recipient safety checklist (laminate optional):
        </p>
        <ol class="list-inside list-decimal space-y-2 text-sm text-ink-muted marker:font-semibold marker:text-secondary-700">
          <li>
            Open the <strong class="font-semibold text-ink">complete</strong> URL
            — hash and all. Missing
            <code class="font-mono text-xs">#...</code>
            means you’re decrypting decorative garbage.
          </li>
          <li>
            Use a normal, updated browser. Sketchy extensions are not your friend.
          </li>
          <li>
            Enter the passphrase if the sender gave you one (on a different
            channel than the link). Typos count against your three tries.
          </li>
          <li>
            Copy the secret into a password manager (or wherever it belongs), then
            assume the link is dead — because after a good read, it is.
          </li>
          <li>
            Don’t re-paste the secret back into email or public chat. You just
            escaped that trap; don’t moonwalk into it.
          </li>
        </ol>
      </section>
    </div>

    <section class="card space-y-4">
      <h2 class="text-lg font-bold">
        Who’s behind the curtain?
      </h2>
      <p class="text-sm text-ink-muted">
        PsstLink runs on Cloudflare Pages + D1 at the edge. No accounts means no
        password database for thieves to plunder. We don’t know your email, your
        name, or what you shared — only anonymous ciphertext blobs until someone
        burns them open.
      </p>
      <p class="text-sm text-ink-muted">
        Per secret we keep: secret ID, encrypted payload + IVs, KDF salt, expiry
        timestamps, passphrase-required flag, optional encrypted verifier,
        failed-guess count. We do
        <strong class="font-semibold text-ink">not</strong> keep plaintext,
        link keys, passphrases, or “who sent whom.” Size limit ~64&nbsp;KB —
        enough for credentials, not for your memoirs.
      </p>
      <p class="text-sm text-ink-muted">
        Ads may fund the free tier; they shouldn’t receive your secret, because
        your secret never hits our page HTML until
        <em>you</em> decrypt locally. Still: we’re a handy envelope, not a
        regulated data vault. Threat-model accordingly.
      </p>
    </section>

    <section class="card-muted space-y-4">
      <h2 class="text-lg font-bold">
        How can I see for myself?
      </h2>
      <p class="text-sm text-ink-muted">
        Trust, but verify — or at least poke it with a stick:
      </p>
      <ul class="list-inside list-disc space-y-2 text-sm text-ink-muted marker:text-accent">
        <li>
          Create a throwaway secret, open DevTools → Network, and watch requests:
          you’ll see ciphertext uploaded and fetched, never a readable secret field.
        </li>
        <li>
          Compare request URLs to your address bar — API calls use
          <code class="font-mono text-xs">/api/secrets/...</code> without the
          <code class="font-mono text-xs">#key</code> attached.
        </li>
        <li>
          Open the same link twice; the second trip should fail — that’s the
          one-view burn protecting you from endless replays.
        </li>
        <li>
          Add a passphrase, botch it on purpose three times, and confirm the link
          vanishes (lockout working as designed).
        </li>
        <li>
          Connect
          <NuxtLink
            to="/connect"
            class="link-accent"
          >MCP</NuxtLink>
          and call
          <code class="font-mono text-xs">check_secret_link</code>
          — it reports expiry and passphrase requirement without destroying the
          secret (unlike opening it in the browser).
        </li>
      </ul>
      <p class="text-sm text-ink-muted">
        Want the product tour without the security microscope?
        <NuxtLink
          to="/what-to-expect"
          class="link-accent"
        >
          What to expect
        </NuxtLink>
        has you covered.
      </p>
    </section>

    <motion-state-panel
      tone="muted"
      title="Safety snapshot"
    >
      We can’t read your secret, we delete it after one good open, passphrases
      ride on another channel, and you can watch the crypto circus in DevTools.
      The rest is choosing trustworthy humans — we don’t sell those.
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