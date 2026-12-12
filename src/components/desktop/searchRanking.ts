type Match = {
  title: string
  detail?: string
  keywords?: string
}

function normalize(value: string) {
  return value.toLowerCase().normalize('NFD').replace(/\p{M}/gu, '')
}

/** Exact titles outrank prefixes, then substrings, keywords, and abbreviations. */
function score(query: string, result: Match) {
  const title = normalize(result.title)
  if (title === query) return 100
  if (title.startsWith(query)) return 90
  const index = title.indexOf(query)
  if (index > 0) return 80 - Math.min(index, 30)
  if (
    normalize(`${result.detail ?? ''} ${result.keywords ?? ''}`).includes(query)
  )
    return 40
  let pos = 0
  for (const char of title) if (char === query[pos]) pos++
  return pos === query.length ? 20 : 0
}

export function search<T extends Match>(entries: T[], query: string) {
  const q = normalize(query.trim())
  if (!q) return []
  return entries
    .map((entry) => ({ entry, score: score(q, entry) }))
    .filter((match) => match.score > 0)
    .sort((a, b) => b.score - a.score)
    .map((match) => match.entry)
}
