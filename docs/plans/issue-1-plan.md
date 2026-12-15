# Implementation Plan - Issue #1: URL Extraction from a String

This plan outlines the architecture, implementation steps, and test strategy for extracting HTTP/HTTPS URLs from arbitrary text strings and formatting them into Schema.org `WebPage` JSON-LD records.

## User Story / Goal
As a developer using the `test_auto_agent` library, I want a helper function that parses text strings for valid `http://` and `https://` URLs, cleans trailing punctuation, deduplicates results, and returns Schema.org `WebPage` JSON-LD objects.

---

## Technical Architecture & Design

### Architectural Decisions
1. **Module Structure**:
   - Create core extraction logic in `src/urlExtractor.js`.
   - Export `extractUrls` directly as a named export and attach it to the `helpers` default export object in `src/index.js`.
2. **Standard Web Standard APIs & Zero Dependencies**:
   - Use JavaScript's standard `URL` constructor for URL parsing and validation.
   - Use Node.js built-in `node:test` and `node:assert` for test coverage.
3. **Safety & Performance**:
   - Use non-backtracking regular expressions (`\bhttps?://[^\s"<>]+`) to extract raw candidate URL tokens in O(N) linear time, preventing ReDoS vulnerabilities.
   - Clean trailing punctuation (e.g. `.`, `,`, `!`, `?`, `:`, `;`, `)`, `]`) prior to `new URL()` validation.

---

## File Changes

### 1. `package.json` (CREATE)
- Add standard ES module package manifest (`"type": "module"`).
- Add `"test": "node --test test/**/*.test.js"` script.

### 2. `src/urlExtractor.js` (CREATE)
- Implement `extractUrls(text)` function:
  - Input Validation:
    - If `text` is `null`, `undefined`, or `""`, return `[]`.
    - If `typeof text !== 'string'`, throw `TypeError('Input must be a string')`.
  - Regex Extraction & Cleaning:
    - Find all candidate tokens matching `/\bhttps?:\/\/[^\s"<>]+/gi`.
    - Strip trailing punctuation characters `. , ! ? : ; ) ]` from candidate tokens (handling balanced parentheses where applicable).
  - URL Validation & Normalization:
    - Pass candidate to `new URL(candidate)`. Ignore any strings that throw `TypeError`.
    - Verify protocol is strictly `http:` or `https:` and hostname is non-empty.
  - Deduplication & Formatting:
    - Track seen normalized URLs (`urlObj.href`) in a `Set` to preserve first occurrence order.
    - Format each unique URL as:
      ```json
      {
        "@context": "https://schema.org",
        "@type": "WebPage",
        "@id": "https://example.com/path",
        "url": "https://example.com/path"
      }
      ```
  - Return array of JSON-LD objects.

### 3. `src/index.js` (MODIFY)
- Re-export `extractUrls` from `./urlExtractor.js`.
- Add `extractUrls` property to `helpers` object.

### 4. `test/urlExtractor.test.js` (CREATE)
- Implement comprehensive unit tests using `node:test` and `node:assert`.

---

## Test Plan & Acceptance Matrix

| Criterion | Test Case | Target Verification |
|---|---|---|
| Single URL | `extracts single HTTP or HTTPS URL as Schema.org WebPage JSON-LD object` | Input `'Visit https://example.com/about'` returns single WebPage record with correct `@context`, `@type`, `@id`, and `url`. |
| Multiple URLs | `extracts multiple distinct HTTP and HTTPS URLs` | Input with multiple URLs returns array of corresponding WebPage objects. |
| Deduplication | `deduplicates identical URLs maintaining first occurrence order` | Duplicate URLs in string return unique WebPage records preserving first appearance order. |
| Trailing Punctuation | `strips trailing sentence punctuation attached to URLs` | Inputs like `'Visit https://example.com.'` or `'(https://foo.bar)'` strip trailing punctuation marks (`.`, `,`, `)`). |
| Invalid / No URLs | `returns empty array when no valid URLs or malformed URLs are present` | Input with no URLs, malformed URLs (`http://`, `https:///`), or non-http protocols (`ftp://`) returns `[]`. |
| Input Resilience | `handles empty string, null, and undefined inputs gracefully, and throws TypeError for non-string types` | `""`, `null`, `undefined` return `[]`. Numbers, objects, arrays throw `TypeError`. |
