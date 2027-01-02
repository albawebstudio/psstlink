import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { describe, expect, it } from 'vitest'

const repoRoot = resolve(import.meta.dirname, '..')

function readRepoFile(relativePath: string): string {
  return readFileSync(resolve(repoRoot, relativePath), 'utf8')
}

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
  })
})