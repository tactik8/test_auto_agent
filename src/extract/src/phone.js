/**
 * Cleans surrounding punctuation from a candidate phone number string.
 *
 * @param {string} raw - Raw candidate string.
 * @returns {string} Cleaned candidate string.
 */
function cleanPhoneCandidate(raw) {
  if (!raw) return ''
  let cand = raw.trim()

  while (cand.length > 0) {
    const firstChar = cand[0]
    if (['"', "'", ':', ';', ',', '.', '!', '?', '['].includes(firstChar)) {
      cand = cand.slice(1).trim()
      continue
    }
    break
  }

  while (cand.length > 0) {
    const lastChar = cand[cand.length - 1]
    if (['.', ',', '!', '?', ':', ';', '"', "'"].includes(lastChar)) {
      cand = cand.slice(0, -1).trim()
      continue
    }
    if (lastChar === ')') {
      const openCount = (cand.match(/\(/g) || []).length
      const closeCount = (cand.match(/\)/g) || []).length
      if (closeCount > openCount) {
        cand = cand.slice(0, -1).trim()
        continue
      }
    }
    if (lastChar === ']') {
      const openCount = (cand.match(/\[/g) || []).length
      const closeCount = (cand.match(/\]/g) || []).length
      if (closeCount > openCount) {
        cand = cand.slice(0, -1).trim()
        continue
      }
    }
    break
  }

  return cand
}

/**
 * Normalizes a cleaned phone candidate string to E.164 / standard formatted string.
 *
 * @param {string} candidate - Cleaned candidate string.
 * @returns {string|null} Normalized phone number string (e.g. "+15551234567") or null if invalid.
 */
function normalizePhoneNumber(candidate) {
  const cleaned = cleanPhoneCandidate(candidate)
  if (!cleaned) return null

  if (/^\d{4}[-\/. ]\d{1,2}[-\/. ]\d{1,2}$/.test(cleaned) || /^\d{1,2}[-\/. ]\d{1,2}[-\/. ]\d{4}$/.test(cleaned)) {
    return null
  }

  const isInternational = cleaned.startsWith('+')
  const digits = cleaned.replace(/\D/g, '')

  if (digits.length < 7 || digits.length > 15) {
    return null
  }

  if (isInternational) {
    return '+' + digits
  }

  if (digits.length === 10) {
    return '+1' + digits
  } else if (digits.length === 11 && digits.startsWith('1')) {
    return '+' + digits
  }

  return '+' + digits
}

/**
 * Extracts phone numbers from text and returns Schema.org ContactPoint JSON-LD records.
 *
 * @param {string} text - Raw input text containing phone numbers.
 * @returns {Array<{ "@context": string, "@type": string, "telephone": string }>} Array of ContactPoint objects.
 */
export function extractPhoneNumbers(text) {
  if (typeof text !== 'string' || !text.trim()) {
    return []
  }

  const phoneRegex = /(?:\+(?:[0-9][\s\-\.\(\)]*){7,15}[0-9]|(?:\+?1[\s\-\.]*)?(?:\([0-9]{3}\)|[0-9]{3})[\s\-\.]*[0-9]{3}[\s\-\.]*[0-9]{4})\b/g
  const matches = text.match(phoneRegex)
  if (!matches) {
    return []
  }

  const seen = new Set()
  const results = []

  for (const rawCandidate of matches) {
    const normalized = normalizePhoneNumber(rawCandidate)
    if (normalized && !seen.has(normalized)) {
      seen.add(normalized)
      results.push({
        '@context': 'https://schema.org',
        '@type': 'ContactPoint',
        telephone: normalized
      })
    }
  }

  return results
}

export default extractPhoneNumbers
