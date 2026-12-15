/**
 * Trims trailing punctuation and handles balanced parentheses/brackets on URL candidates.
 *
 * @param {string} rawCandidate - Raw candidate URL string.
 * @returns {string} Cleaned URL candidate.
 */
function cleanCandidate(rawCandidate) {
  let cand = rawCandidate;

  while (cand.length > 0) {
    const lastChar = cand[cand.length - 1];

    if (['.', ',', '!', '?', ':', ';', '"', "'"].includes(lastChar)) {
      cand = cand.slice(0, -1);
      continue;
    }

    if (lastChar === ')') {
      const openCount = (cand.match(/\(/g) || []).length;
      const closeCount = (cand.match(/\)/g) || []).length;
      if (closeCount > openCount) {
        cand = cand.slice(0, -1);
        continue;
      }
    }

    if (lastChar === ']') {
      const openCount = (cand.match(/\[/g) || []).length;
      const closeCount = (cand.match(/\]/g) || []).length;
      if (closeCount > openCount) {
        cand = cand.slice(0, -1);
        continue;
      }
    }

    break;
  }

  return cand;
}

/**
 * Cleans and validates a raw candidate URL.
 *
 * @param {string} rawCandidate - Raw candidate string matching HTTP/HTTPS pattern.
 * @returns {string|null} Validated URL href or null if invalid.
 */
function cleanAndValidateUrl(rawCandidate) {
  const cleaned = cleanCandidate(rawCandidate);
  if (!cleaned) return null;
  try {
    const urlObj = new URL(cleaned);
    if (urlObj.protocol === 'http:' || urlObj.protocol === 'https:') {
      return urlObj.href;
    }
  } catch {
    return null;
  }
  return null;
}

/**
 * Extracts valid HTTP/HTTPS URLs from input text and returns Schema.org WebPage JSON-LD records.
 *
 * @param {string} text - Raw input text containing potential URLs.
 * @returns {Array<Object>} Array of Schema.org WebPage JSON-LD objects.
 */
export function extractUrls(text) {
  if (typeof text !== 'string' || !text.trim()) {
    return [];
  }

  const candidateRegex = /\bhttps?:\/\/[^\s"<>]+/gi;
  const matches = text.match(candidateRegex);
  if (!matches) {
    return [];
  }

  const seen = new Set();
  const results = [];

  for (const rawCandidate of matches) {
    const validUrl = cleanAndValidateUrl(rawCandidate);
    if (validUrl && !seen.has(validUrl)) {
      seen.add(validUrl);
      results.push({
        '@context': 'https://schema.org',
        '@type': 'WebPage',
        url: validUrl
      });
    }
  }

  return results;
}

export default extractUrls;
