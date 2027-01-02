import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { describe, expect, it } from 'vitest'

const repoRoot = resolve(import.meta.dirname, '..')

function readRepoFile(relativePath: string): string {
  return readFileSync(resolve(repoRoot, relativePath), 'utf8')
}

describe('default layout header', () => {
  it('uses a hamburger toggle for main nav on small screens', () => {
    const layout = readRepoFile('app/layouts/default.vue')

    expect(layout).toContain('mobileNavOpen')
    expect(layout).toContain('aria-controls="mobile-main-nav"')
    expect(layout).toContain('id="mobile-main-nav"')
    expect(layout).toContain('hidden items-center gap-1 md:flex')
    expect(layout).toContain('toggleMobileNav')
  })
})

describe('default layout footer', () => {
  it('uses multi-column footer with tagline and main nav links', () => {
    const layout = readRepoFile('app/layouts/default.vue')

    expect(layout).toContain('one link. One peek. No accounts')
    expect(layout).toContain('no drama')
    expect(layout).toContain('<brand-logo img-class="h-28 w-auto" />')
    expect(layout).toContain('to="/what-to-expect"')
    expect(layout).toContain('to="/in-good-hands"')
    expect(layout).toContain('to="/connect"')
    expect(layout).toContain('https://github.com/albawebstudio/psstlink')
    expect(layout).toContain('to="/privacy"')
    expect(layout).toContain('Privacy Policy')
    expect(layout).toContain('to="/terms"')
    expect(layout).toContain('Terms &amp; Conditions')
    expect(layout).toContain('<buy-me-coffee-button />')
    expect(layout).toContain('sm:grid-cols-[minmax(0,auto)_minmax(0,1fr)_minmax(0,auto)]')
  })

  it('loads Buy me a coffee embed with Alba Web Studio slug', () => {
    const bmc = readRepoFile('app/components/BuyMeCoffeeButton.vue')

    expect(bmc).toContain('cdnjs.buymeacoffee.com/1.0.0/button.prod.min.js')
    expect(bmc).toContain('slug: \'albawebstudio\'')
    expect(bmc).toContain('Buy me a coffee')
    expect(bmc).toContain('bmcBtnWidget')
    expect(bmc).toContain('el.innerHTML = render')
  })
})