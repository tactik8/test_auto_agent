# Implementation Plan - Issue #4: URL Extraction from a String

This plan outlines the architecture, file-level changes, exact function contracts, edge case handling, and test strategy for extracting HTTP/HTTPS URLs from arbitrary text strings and returning Schema.org `WebPage` JSON-LD records.

## User Story / Goal
As a developer using the `test_auto_agent` library, I want a utility function under the `extract` namespace to extract valid URLs from a raw text string and format each distinct URL into a Schema.org `WebPage` JSON-LD object.

---

## Technical Architecture & Design

### Architectural Principles & Placement
1. **Namespace & File Organization**:
   - Create core extraction logic in `src/extract/src/url.js`.
   - Re-export `extractUrls` in `src/extract/index.js` under the `extract` namespace export (as `extract.urls` and `extract.extractUrls`).
2. **Input Sanitation & Safety**:
   - Defensive type checking: returns `[]` for `null`, `undefined`, numbers, objects, arrays, or empty strings.
   - ReDoS protection: use safe non-backtracking regular expression (`/\bhttps?:\/\/[^\s"<>]+/gi`) to extract URL candidates.
3. **Punctuation Trimming & Normalization**:
   - Iteratively trim trailing punctuation characters (`.`, `,`, `!`, `?`, `:`, `;`, `"`, `'`, `)`, `]`) appended to URLs in prose.
   - Account for balanced parentheses in URLs (e.g., Wikipedia URLs containing `()`).
   - Validate candidates using native `new URL()` constructor.
4. **Deduplication**:
   - Use a `Set` to track normalized URL hrefs and avoid duplicate JSON-LD WebPage objects.

---

## Atomic File Changes

### 1. `src/extract/src/url.js` (CREATE)

#### Exact Function Signature
```javascript
/**
 * Extracts valid HTTP/HTTPS URLs from input text and returns Schema.org WebPage JSON-LD records.
 * 
 * @param {string} text - Raw input text containing potential URLs.
 * @returns {Array<Object>} Array of Schema.org WebPage JSON-LD objects.
 */
export function extractUrls(text)
```

#### Detailed Implementation Contract
- **Input Check:**
  - If `typeof text !== 'string'` or `!text.trim()`, return `[]`.
- **Candidate Extraction:**
  - `const candidateRegex = /\bhttps?:\/\/[^\s"<>]+/gi;`
  - Find matches using `text.match(candidateRegex)`. If `null`, return `[]`.
- **Cleaning & Validation Helper:**
  - Function `cleanAndValidateUrl(rawCandidate)`:
    - Strip trailing punctuation: `.`, `,`, `!`, `?`, `:`, `;`, `"`, `'`, `)`, `]`.
    - Retain balanced parentheses if opening `(` exists within the URL path.
    - Instantiate `new URL(cleanedCandidate)`. Catch thrown exceptions and return `null`.
    - Verify `urlObj.protocol === 'http:' || urlObj.protocol === 'https:'`.
    - Return `urlObj.href`.
- **Deduplication & Mapping:**
  - Maintain `const seen = new Set()`.
  - Maintain `const results = []`.
  - For each raw candidate:
    - `const validUrl = cleanAndValidateUrl(rawCandidate)`.
    - If `validUrl` and `!seen.has(validUrl)`:
      - `seen.add(validUrl)`
      - Push to `results`:
        ```javascript
        {
          "@context": "https://schema.org",
          "@type": "WebPage",
          "url": validUrl
        }
        ```
- Return `results`.

### 2. `src/extract/index.js` (MODIFY)

#### Changes
- Import `extractUrls` from `./src/url.js`.
- Add `urls: extractUrls` and `extractUrls` to the exported `extract` object.

```javascript
import * as email from './src/email.js'
import { extractUrls } from './src/url.js'

export const extract = {
  email,
  urls: extractUrls,
  extractUrls
}

export default extract
```

### 3. `test/extract/url.test.js` (CREATE)

#### Test Suite Structure
Implement unit test suite using Node.js native `node:test` and `node:assert` modules.

---

## Test Plan & Acceptance Criteria Mapping

| Acceptance Criterion | Test Case Description | Expected Result / Assertion |
|---|---|---|
| **AC-1:** Single/Multiple Valid URLs | `extractUrls extracts HTTP and HTTPS URLs into Schema.org WebPage JSON-LD objects` | Input: `"Visit https://example.com/page and http://test.org"` -> Returns array with 2 objects containing `@context: "https://schema.org"`, `@type: "WebPage"`, and corresponding `url`. |
| **AC-2:** Deduplication | `extractUrls deduplicates identical URLs in input text` | Input: `"Link: https://example.com/page and again https://example.com/page"` -> Returns 1 WebPage record for `"https://example.com/page"`. |
| **AC-3:** Prose & Punctuation Trimming | `extractUrls cleans trailing punctuation and handles enclosed parentheses` | Input: `"Check (https://example.com/path). Also https://domain.com/item, and https://wiki.org/foo(bar)"` -> Returns cleaned URLs `"https://example.com/path"`, `"https://domain.com/item"`, `"https://wiki.org/foo(bar)"`. |
| **AC-4:** No URLs Found | `extractUrls returns empty array [] when string has no valid HTTP/HTTPS URLs` | Input: `"Just plain text with no links or ftp://invalid.com"` -> Returns `[]`. |
| **AC-5:** Non-string / Invalid Inputs | `extractUrls safely returns [] for non-string or empty inputs` | Inputs: `null`, `undefined`, `123`, `{}`, `[]`, `""` -> All return `[]`. |
