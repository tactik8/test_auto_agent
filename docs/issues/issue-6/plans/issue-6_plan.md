# Implementation Blueprint - Issue #6: Extract Phone Numbers

## Overview
Implement `extractPhoneNumbers` function within `src/extract/src/phone.js` to extract phone numbers from raw text strings and format them as Schema.org `ContactPoint` JSON-LD objects. Ensure proper normalization to E.164 standard, deduplication, error handling for non-string inputs, date string exclusion, and proper module exports under the `extract` namespace.

---

## File Changes Overview

| File Path | Action | Description |
|---|---|---|
| `src/extract/src/phone.js` | CREATE / MODIFY | Core extraction logic, regex candidate matching, punctuation cleaning (`cleanPhoneCandidate`), and E.164 normalization (`normalizePhoneNumber`). |
| `src/extract/index.js` | MODIFY | Export `phoneNumbers` and `extractPhoneNumbers` functions under `extract` namespace. |
| `test/extract/phone.test.js` | CREATE / MODIFY | Comprehensive unit tests for extraction, normalization, deduplication, edge cases, date exclusion, and exports. |

---

## Detailed Specifications per File

### 1. `src/extract/src/phone.js`

#### Internal Helper Functions

- **`cleanPhoneCandidate(raw: string): string`**
  - **Input:** Raw candidate string extracted via regex.
  - **Behavior:**
    - Removes leading punctuation: `"`, `'`, `:`, `;`, `,`, `.`, `!`, `?`, `[`.
    - Removes trailing punctuation: `.`, `,`, `!`, `?`, `:`, `;`, `"`, `'`.
    - Handles unmatched closing parentheses `)` or brackets `]` at the end of candidate strings.
  - **Return:** Trimmed and cleaned candidate string.

- **`normalizePhoneNumber(candidate: string): string | null`**
  - **Input:** Cleaned candidate string.
  - **Behavior:**
    - Rejects strings matching ISO date patterns (`YYYY-MM-DD`, `DD-MM-YYYY`, etc.).
    - Extracts numeric digits `replace(/\D/g, '')`.
    - Validates digit length (must be between 7 and 15 digits).
    - If string starts with `+` (international), returns `+` followed by extracted digits.
    - If 10 digits (NANP standard), returns `+1` followed by digits.
    - If 11 digits starting with `1`, returns `+` followed by digits.
    - Defaults to `+` followed by digits.
  - **Return:** Standardized E.164 string (e.g. `+15551234567`) or `null` if invalid.

#### Main Exported Function

- **`extractPhoneNumbers(text: unknown): Array<{ "@context": string, "@type": string, "telephone": string }>`**
  - **Signature:** `export function extractPhoneNumbers(text)`
  - **Behavior:**
    - Returns `[]` immediately if `text` is not a string or if `text.trim()` is empty.
    - Uses regex pattern `/(?:\+(?:[0-9][\s\-\.\(\)]*){7,15}[0-9]|(?:\+?1[\s\-\.]*)?(?:\([0-9]{3}\)|[0-9]{3})[\s\-\.]*[0-9]{3}[\s\-\.]*[0-9]{4})\b/g` to find candidate matches.
    - Iterates over regex matches, normalizes each using `normalizePhoneNumber`.
    - Deduplicates candidates using a `Set` tracking normalized phone numbers.
    - Maps each unique normalized phone number into Schema.org `ContactPoint` object format:
      ```javascript
      {
        '@context': 'https://schema.org',
        '@type': 'ContactPoint',
        telephone: normalized
      }
      ```
  - **Exports:** Named export `extractPhoneNumbers` and `default extractPhoneNumbers`.

---

### 2. `src/extract/index.js`

- **Imports:** Add `import { extractPhoneNumbers } from './src/phone.js'`.
- **Exports:** Include `phoneNumbers: extractPhoneNumbers` and `extractPhoneNumbers` inside `export const extract`.

```javascript
import * as email from './src/email.js'
import { extractUrls } from './src/url.js'
import { extractPhoneNumbers } from './src/phone.js'

export const extract = {
  email,
  urls: extractUrls,
  extractUrls,
  phoneNumbers: extractPhoneNumbers,
  extractPhoneNumbers
}

export default extract
```

---

### 3. `test/extract/phone.test.js`

Comprehensive test suite using `node:test` and `node:assert`:
- Extract standard international and NANP phone numbers into ContactPoint JSON-LD objects.
- Deduplicate phone numbers across different input formats.
- Clean surrounding punctuation, quotes, trailing periods, and unmatched brackets.
- Return empty array `[]` when input contains dates or zip codes without valid phone numbers.
- Safely return `[]` for invalid/non-string inputs (`null`, `undefined`, numbers, objects, arrays, empty strings).
- Verify namespace exports on `extract.phoneNumbers` and `extract.extractPhoneNumbers`.

---

## Verification & Test Execution

Execute tests using Node's native test runner:

```bash
node --test test/extract/phone.test.js
```

Or run all tests in the repository:

```bash
node --test test/**/*.test.js
```
