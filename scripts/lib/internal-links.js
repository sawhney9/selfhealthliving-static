// The writer is told the exact URLs of published posts, but it still drifts:
// shortened slugs (/train/zombie-cells/), absolute links to the live domain,
// a missing trailing slash. Unlinking those loses a link the post should have,
// so map each one to the real page when the match is unambiguous.

const SITE_HOST = /^https?:\/\/(www\.)?selfhealthliving\.com/i
const SITE_ORIGIN = 'https://selfhealthliving.com'

const STOPWORDS = new Set([
  'a', 'an', 'and', 'the', 'of', 'on', 'in', 'to', 'for', 'our', 'your', 'you', 'is', 'it',
  'how', 'why', 'what', 'with', 'that', 'this', 'more', 'piece', 'post', 'article', 'guide',
  'read', 'here', 'see', 'train', 'fuel', 'signals', 'can', 'its', 'about', 'from', 'by',
])

function tokens(s) {
  return s.toLowerCase().split(/[^a-z0-9]+/)
    .map(t => t.replace(/s$/, ''))
    .filter(t => t.length > 1 && !STOPWORDS.has(t))
}

function normalizePath(href) {
  const path = href.replace(SITE_HOST, '').split(/[?#]/)[0]
  if (!path.startsWith('/')) return null
  return path.replace(/\/?$/, '/')
}

function bestMatch(path, text, knownUrls) {
  const wanted = new Set([...tokens(path), ...tokens(text)])
  const pillar = path.split('/')[1]
  let best = null, bestScore = 0, runnerUp = 0
  for (const url of knownUrls) {
    const parts = url.split('/').filter(Boolean)
    if (parts.length < 2) continue
    let score = tokens(parts[1]).filter(t => wanted.has(t)).length
    if (!score) continue
    if (parts[0] === pillar) score += 0.5
    if (score > bestScore) { runnerUp = bestScore; bestScore = score; best = url }
    else if (score > runnerUp) runnerUp = score
  }
  // Two shared words and a clear winner; anything vaguer is a guess.
  return bestScore >= 2 && bestScore > runnerUp ? best : null
}

/**
 * Rewrites internal links in markdown so each points at a real published page,
 * as a full https://selfhealthliving.com URL so it also works in the review
 * email, the newsletter, and anywhere else the text is reused.
 * Known links are normalized, near-misses are repaired, the rest lose the link
 * but keep their text. External links are untouched.
 */
export function repairInternalLinks(content, knownUrls) {
  const fixed = [], removed = []
  const out = content.replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, (all, text, href) => {
    const path = normalizePath(href)
    if (!path) return all
    if (knownUrls.has(path)) return `[${text}](${SITE_ORIGIN}${path}${href.match(/[?#].*$/)?.[0] ?? ''})`
    const match = bestMatch(path, text, knownUrls)
    if (match) { fixed.push(`${href} → ${match}`); return `[${text}](${SITE_ORIGIN}${match})` }
    removed.push(href)
    return text
  })
  return { content: out, fixed, removed }
}
