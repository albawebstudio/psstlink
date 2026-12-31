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
