import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { describe, expect, it } from 'vitest'

const repoRoot = resolve(import.meta.dirname, '..')

function readRepoFile(relativePath: string): string {
  return readFileSync(resolve(repoRoot, relativePath), 'utf8')
}

describe('in-good-hands page', () => {
  it('includes required security subheadings', () => {
    const page = readRepoFile('app/pages/in-good-hands.vue')
    const headings = [
      'In good hands?',
      'Can anyone sneak a peek?',
      'What happens after the big reveal?',
      'Oops, wrong person!',
      'I got a link. Now what?',
      'Who’s behind the curtain?',
      'How can I see for myself?',
    ]
    for (const heading of headings) {
      expect(page).toContain(heading)
    }
  })
})

describe('privacy page', () => {
  it('covers core privacy topics aligned with product behavior', () => {
    const page = readRepoFile('app/pages/privacy.vue')
    const headings = [
      'Privacy policy',
      'Who runs PsstLink',
      'What we don’t collect',
      'What we temporarily store',
      'Cookies and local storage',
      'We don’t sell your data',
    ]
    for (const heading of headings) {
      expect(page).toContain(heading)
    }
    expect(page).toContain('psstlink-color-scheme')
    expect(page).toContain('Alba Web Studio')
  })
})

describe('terms page', () => {
  it('covers core terms aligned with product behavior', () => {
    const page = readRepoFile('app/pages/terms.vue')
    const headings = [
      'Terms &amp; conditions',
      'What the Service is',
      'Acceptable use',
      'Your responsibilities',
      'Limitation of liability',
      'Governing law',
    ]
    for (const heading of headings) {
      expect(page).toContain(heading)
    }
    expect(page).toContain('to="/privacy"')
    expect(page).toContain('64&nbsp;KB')
  })
})
