const SECRET_ID_PATTERN = /^[A-Za-z0-9_-]{16,32}$/

export interface ParsedPsstLink {
  secretId: string
  linkKey?: string
}

export function parsePsstLinkInput(input: string): ParsedPsstLink | null {
  const trimmed = input.trim()
  if (!trimmed) return null

  if (SECRET_ID_PATTERN.test(trimmed)) {
    return { secretId: trimmed }
  }

  try {
    const url = new URL(trimmed)
    const pathMatch = url.pathname.match(/\/s\/([A-Za-z0-9_-]{16,32})\/?$/)
    if (!pathMatch) return null

    const secretId = pathMatch[1]
    const linkKey = url.hash.length > 1 ? url.hash.slice(1) : undefined
    return { secretId, linkKey }
  } catch {
    return null
  }
}

export function buildPsstShareUrl(
  origin: string,
  secretId: string,
  linkKey: string,
): string {
  const base = origin.replace(/\/$/, '')
  return `${base}/s/${secretId}#${linkKey}`
}