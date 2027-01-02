<script setup lang="ts">
const effectiveDate = 'December 1, 2026'

useSeoMeta({
  title: 'Terms & Conditions — PsstLink',
  description:
    'Rules of the road for PsstLink: one-time secret links, acceptable use, disclaimers, and what we expect from you.',
})
</script>

<template>
  <div class="space-y-12 lg:space-y-14">
    <section class="space-y-4 text-center lg:text-left">
      <p class="eyebrow">
        The fine print, human edition
      </p>
      <h1 class="text-4xl font-extrabold tracking-tight sm:text-5xl">
        Terms &amp; conditions
      </h1>
      <p class="text-lg text-ink-muted">
        By using PsstLink, you agree to these terms. They match how the product
        actually behaves — one-time links, browser encryption, no accounts — not
        a fantasy vault with concierge recovery. Effective
        <time datetime="2026-12-01">{{ effectiveDate }}</time>.
      </p>
    </section>

    <motion-state-panel
      tone="muted"
      title="TL;DR"
    >
      Use PsstLink lawfully. Don’t abuse the service or store forbidden content.
      Secrets burn after one successful read; we can’t undelete them. The service is
      provided as-is. You’re responsible for who you send links to and for your own
      security. See
      <NuxtLink
        to="/privacy"
        class="link-accent font-semibold"
      >Privacy policy</NuxtLink>
      for data practices.
    </motion-state-panel>

    <div class="space-y-6">
      <section class="card space-y-3">
        <h2 class="text-lg font-bold">
          Who you’re dealing with
        </h2>
        <p class="text-sm text-ink-muted">
          PsstLink is offered by
          <a
            href="https://albawebstudio.com"
            class="link-accent"
            target="_blank"
            rel="noopener noreferrer"
          >Alba Web Studio, LLC</a>
          (“we,” “us”). The website, APIs, and MCP connector at
          <a
            href="https://psstlink.com"
            class="link-accent"
          >psstlink.com</a>
          are the “Service.” “You” is whoever uses it — creators, recipients, or bots
          with permission.
        </p>
      </section>

      <section class="card space-y-3">
        <h2 class="text-lg font-bold">
          What the Service is
        </h2>
        <p class="text-sm text-ink-muted">
          PsstLink lets you encrypt a short secret in your browser, upload ciphertext
          to our servers, and share a link that can be opened successfully once (then
          deleted). Optional passphrases, expiring links, and client-side decryption
          are described in
          <NuxtLink
            to="/what-to-expect"
            class="link-accent"
          >What to expect</NuxtLink>.
          It is a convenience tool for passing credentials and similar material — not
          long-term storage, not a password manager, not legal or medical advice.
        </p>
      </section>

      <section class="card space-y-3">
        <h2 class="text-lg font-bold">
          Eligibility
        </h2>
        <p class="text-sm text-ink-muted">
          You must be old enough to form a binding agreement where you live (at least
          13, and 18+ where required for certain content). You represent that your use
          complies with applicable law. If you’re using PsstLink on behalf of an
          organization, you have authority to bind that organization to these terms.
        </p>
      </section>

      <section class="card space-y-3">
        <h2 class="text-lg font-bold">
          Acceptable use
        </h2>
        <p class="text-sm text-ink-muted">
          Be a decent internet citizen. You agree not to:
        </p>
        <ul class="list-inside list-disc space-y-2 text-sm text-ink-muted marker:text-secondary-700">
          <li>Use the Service for anything illegal, fraudulent, or harmful.</li>
          <li>Store or distribute malware, spam infrastructure, stolen data, or content that violates others’ rights.</li>
          <li>Attack or overload our systems (automated scraping, brute forcing links, attempting to bypass rate limits or cryptography).</li>
          <li>Misrepresent who you are or impersonate others when sharing links.</li>
          <li>Reverse engineer the Service to undermine security, except where law expressly allows.</li>
        </ul>
        <p class="text-sm text-ink-muted">
          We may block abuse, remove secrets, or restrict access if we believe you’re
          breaking these rules — without a dramatic courtroom montage, but seriously.
        </p>
      </section>

      <section class="card space-y-3">
        <h2 class="text-lg font-bold">
          Your responsibilities
        </h2>
        <p class="text-sm text-ink-muted">
          Security is a team sport where you’re most of the team:
        </p>
        <ul class="list-inside list-disc space-y-2 text-sm text-ink-muted marker:text-secondary-700">
          <li>
            Share the <strong class="font-semibold text-ink">full URL</strong>, including the
            <code class="font-mono text-xs">#key</code> fragment — dropping it turns your secret into decorative noise.
          </li>
          <li>Choose trustworthy recipients; anyone with the full link before burn can open the secret.</li>
          <li>Use optional passphrases on a separate channel when the secret matters.</li>
          <li>Respect the size limit (about 64&nbsp;KB per secret) and expiry windows you select.</li>
          <li>Keep your devices and browsers in reasonable shape; we can’t fix malware or shoulder surfers.</li>
        </ul>
        <p class="text-sm text-ink-muted">
          After a successful read, our copy is gone. We cannot recover burned or expired
          links — that’s the feature, not a bug.
        </p>
      </section>

      <section class="card space-y-3">
        <h2 class="text-lg font-bold">
          MCP and API use
        </h2>
        <p class="text-sm text-ink-muted">
          Tools that connect via
          <NuxtLink
            to="/connect"
            class="link-accent"
          >MCP</NuxtLink>
          must follow these terms and our intended use (create/check links, not hammer
          the API). Integrations are your responsibility; we don’t warrant third-party
          assistants or IDEs.
        </p>
      </section>

      <section class="card space-y-3">
        <h2 class="text-lg font-bold">
          Open source
        </h2>
        <p class="text-sm text-ink-muted">
          PsstLink’s source is available on
          <a
            href="https://github.com/albawebstudio/psstlink"
            class="link-accent"
            target="_blank"
            rel="noopener noreferrer"
          >GitHub</a>.
          Self-hosting is welcome under the repository license; running your own copy
          doesn’t create a support contract with us unless we agree in writing.
        </p>
      </section>

      <section class="card space-y-3">
        <h2 class="text-lg font-bold">
          Ads and third parties
        </h2>
        <p class="text-sm text-ink-muted">
          We may show ads (for example Google AdSense) to help keep the Service free.
          Third-party ad and hosting providers have their own terms and policies. We
          don’t control their services.
        </p>
      </section>

      <section class="card space-y-3">
        <h2 class="text-lg font-bold">
          Disclaimers
        </h2>
        <p class="text-sm text-ink-muted">
          THE SERVICE IS PROVIDED “AS IS” AND “AS AVAILABLE.” WE DISCLAIM ALL WARRANTIES,
          EXPRESS OR IMPLIED, INCLUDING MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE,
          AND NON-INFRINGEMENT. We do not guarantee uninterrupted operation, perfect
          security, or that every link will reach the right human before the wrong one.
          See
          <NuxtLink
            to="/in-good-hands"
            class="link-accent"
          >In good hands?</NuxtLink>
          for a candid security overview — not a guarantee.
        </p>
      </section>

      <section class="card space-y-3">
        <h2 class="text-lg font-bold">
          Limitation of liability
        </h2>
        <p class="text-sm text-ink-muted">
          TO THE MAXIMUM EXTENT PERMITTED BY LAW, ALBA WEB STUDIO, LLC AND ITS AFFILIATES
          WILL NOT BE LIABLE FOR INDIRECT, INCIDENTAL, SPECIAL, CONSEQUENTIAL, OR PUNITIVE
          DAMAGES, OR ANY LOSS OF PROFITS, DATA, GOODWILL, OR SECRETS — INCLUDING SECRETS
          LEAKED BY RECIPIENTS, LOST LINK KEYS, OR EXPIRED SECRETS. OUR TOTAL LIABILITY
          FOR ANY CLAIM RELATING TO THE SERVICE IS LIMITED TO THE GREATER OF (A) AMOUNTS
          YOU PAID US FOR THE SERVICE IN THE TWELVE MONTHS BEFORE THE CLAIM, OR (B)
          US&nbsp;$100. Many uses of PsstLink are free, so (B) often applies. Some
          jurisdictions don’t allow certain limits; in those cases, limits apply to the
          fullest extent allowed.
        </p>
      </section>

      <section class="card space-y-3">
        <h2 class="text-lg font-bold">
          Indemnity
        </h2>
        <p class="text-sm text-ink-muted">
          You agree to defend and indemnify us against claims arising from your use of
          the Service, your content, or your violation of these terms or applicable law —
          including if someone didn’t appreciate what you put in a secret.
        </p>
      </section>

      <section class="card space-y-3">
        <h2 class="text-lg font-bold">
          Changes and termination
        </h2>
        <p class="text-sm text-ink-muted">
          We may modify the Service or these terms. We’ll update the effective date when
          terms change. Continued use means you accept the update. We may suspend or stop
          offering the Service (or parts of it) at any time. Existing secrets remain subject
          to their expiry and burn rules; don’t treat us as your archive.
        </p>
      </section>

      <section class="card space-y-3">
        <h2 class="text-lg font-bold">
          Governing law
        </h2>
        <p class="text-sm text-ink-muted">
          These terms are governed by the laws of the State of Minnesota and applicable
          U.S. federal law, without regard to conflict-of-law rules. Disputes should be
          brought in the state or federal courts located in Minnesota, unless mandatory
          consumer protections in your country say otherwise.
        </p>
      </section>

      <section class="card space-y-3">
        <h2 class="text-lg font-bold">
          Contact
        </h2>
        <p class="text-sm text-ink-muted">
          Questions about these terms? Reach us via
          <a
            href="https://albawebstudio.com"
            class="link-accent"
            target="_blank"
            rel="noopener noreferrer"
          >Alba Web Studio</a>
          or open an issue on
          <a
            href="https://github.com/albawebstudio/psstlink"
            class="link-accent"
            target="_blank"
            rel="noopener noreferrer"
          >GitHub</a>.
          Privacy questions belong on the
          <NuxtLink
            to="/privacy"
            class="link-accent"
          >Privacy policy</NuxtLink>
          page.
        </p>
      </section>
    </div>

    <div class="flex flex-wrap gap-3">
      <NuxtLink
        to="/"
        class="btn-primary"
      >
        Create a psst link
      </NuxtLink>
      <NuxtLink
        to="/privacy"
        class="btn-secondary"
      >
        Privacy policy
      </NuxtLink>
    </div>
  </div>
</template>
