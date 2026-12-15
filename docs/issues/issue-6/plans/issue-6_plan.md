# Implementation Blueprint - Extract Phone Numbers (#6)

## 1. Architecture & Design Overview
This blueprint outlines the implementation of `extractPhoneNumbers`, a utility function within the `extract` namespace (`src/extract/`) that extracts phone numbers from raw text strings and formats them into Schema.org `ContactPoint` JSON-LD records.

The module follows the existing repository pattern seen in `src/extract/src/url.js` and `test/extract/url.test.js`:
- Core extraction logic resides in `src/extract/src/phone.js`.
- `src/extract/index.js` re-exports the function under `extract.phoneNumbers` and `extract.extractPhoneNumbers`.
- Tests are added in `test/extract/phone.test.js` using Node's native test runner (`node:test`) and assertion library (`node:assert`).

---

## 2. Atomic File Changes

### Change 1: CREATE `src/extract/src/phone.js`
**Action:** `CREATE`  
**Purpose:** Implement `extractPhoneNumbers` function and helper routines for cleaning, normalizing, and deduplicating phone numbers.

**Function Signatures & Contracts:**
```javascript
/**
 * Cleans surrounding punctuation from a candidate phone number string.
 * @param {string} raw - Raw candidate string.
 * @returns {string} Cleaned candidate string.
 */
function cleanPhoneCandidate(raw)

/**
 * Normalizes a cleaned phone candidate string to E.164 / standard formatted string.
 * @param {string} candidate - Cleaned candidate string.
 * @returns {string|null} Normalized phone number string (e.g. "+15551234567") or null if invalid.
 */
function normalizePhoneNumber(candidate)

/**
 * Extracts phone numbers from text and returns Schema.org ContactPoint JSON-LD records.
 * @param {string} text - Raw input text containing phone numbers.
 * @returns {Array<{ "@context": string, "@type": string, "telephone": string }>} Array of ContactPoint objects.
 */
export function extractPhoneNumbers(text)
```

**Detailed Implementation Logic:**
1. **Input Guard:** Check `if (typeof text !== 'string' || !text.trim()) return []`.
2. **Regex Candidate Extraction:**
   - Use regex patterns targeting:
     - International format: `\+(?:[0-9][\s\-\.\(\)]*){7,15}[0-9]\b`
     - Standard / NANP format: `(?:\+?1[\s\-\.]*)?(?:\([0-9]{3}\)|[0-9]{3})[\s\-\.]*[0-9]{3}[\s\-\.]*[0-9]{4}\b`
   - Filter out patterns that look like dates (e.g., `YYYY-MM-DD` or `YYYY/MM/DD`).
3. **Cleaning & Normalization:**
   - Remove trailing punctuation (`.`, `,`, `!`, `?`, `"`, `'`, closing parens/brackets if unbalanced).
   - Convert candidate to standard digits with leading `+` if international/NANP:
     - If starting with `+`, strip non-digits except initial `+`.
     - If 10 digits (US/NANP), prepend `+1` (e.g., `(555) 019-2834` -> `+15550192834`).
     - If 11 digits starting with `1`, prepend `+` (e.g., `15550192834` -> `+15550192834`).
   - Validate digit count (must be between 7 and 15 digits).
4. **Deduplication & JSON-LD Formatting:**
   - Maintain `seen` Set of normalized phone strings.
   - Push `{ "@context": "https://schema.org", "@type": "ContactPoint", "telephone": normalized }` to results array.

---

### Change 2: MODIFY `src/extract/index.js`
**Action:** `MODIFY`  
**Purpose:** Export `extractPhoneNumbers` under the `extract` namespace as `phoneNumbers` and `extractPhoneNumbers`.

**Diff Spec:**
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

### Change 3: CREATE `test/extract/phone.test.js`
**Action:** `CREATE`  
**Purpose:** Unit test suite covering all functional requirements, edge cases, deduplication, punctuation trimming, and namespace exports.

**Imports:**
```javascript
import { test, describe } from 'node:test'
import assert from 'node:assert'
import { extractPhoneNumbers } from '../../src/extract/src/phone.js'
import { extract } from '../../src/extract/index.js'
```

---

## 3. Step-by-Step Implementation Sequence

1. **Step 1:** Create `src/extract/src/phone.js` containing phone candidate matching, cleaning, normalization, and JSON-LD record formatting.
2. **Step 2:** Update `src/extract/index.js` to re-export `extractPhoneNumbers` and `phoneNumbers`.
3. **Step 3:** Create `test/extract/phone.test.js` with tests mapping to all acceptance criteria.
4. **Step 4:** Execute test suite to verify all test cases pass.

---

## 4. Edge Case & Error Handling Plan

| Case / Scenario | Expected Behavior | Handling Strategy |
| :--- | :--- | :--- |
| `null`, `undefined`, `123`, `{}` | Return `[]` | Type check `typeof text !== 'string'` |
| Empty string `""` or whitespace `" "` | Return `[]` | Check `!text.trim()` |
| Prose with trailing punctuation `"Call +1-555-123-4567."` | Return `telephone: "+15551234567"` | Punctuation stripping in `cleanPhoneCandidate` |
| Same number formatted differently (`+1 (555) 019-2834` vs `555-019-2834`) | Deduplicated to single record `+15550192834` | Normalize to E.164 before checking `Set` |
| ISO Date strings (`2026-12-15`) | Ignored, returns `[]` | Reject candidates matching date regex patterns |
| Numeric IDs or zip codes (`90210`) | Ignored, returns `[]` | Require phone-specific structure/digit counts |

---

## 5. Test Plan Mapped to Acceptance Criteria

| Acceptance Criterion | Test Case Description | Test Method in `test/extract/phone.test.js` |
| :--- | :--- | :--- |
| **AC 1:** Extracts international/NANP phone numbers into ContactPoint JSON-LD | Test extracting valid international (`+44 20 7946 0958`) and NANP (`(555) 123-4567`) numbers | `test('extracts international and NANP phone numbers into ContactPoint JSON-LD objects')` |
| **AC 2:** Varied format deduplication | Test string with `+1 (555) 019-2834` and `555-019-2834` returns 1 deduplicated object | `test('deduplicates phone numbers in varied formats')` |
| **AC 3:** Punctuation & quote trimming | Test string `"Call +1-555-123-4567."` or `"Phone: (555) 123-4567!"` trims trailing punctuation | `test('cleans trailing punctuation and quotes from phone numbers')` |
| **AC 4:** No phone / dates handling | Test string with dates `2026-12-15` or text without phones returns `[]` | `test('returns [] for text without phone numbers or containing dates')` |
| **AC 5:** Non-string / invalid inputs | Test `null`, `undefined`, `123`, `{}`, `[]`, `""` return `[]` | `test('safely returns [] for non-string or empty inputs')` |
| **Namespace Export:** Export verification | Check `extract.phoneNumbers` and `extract.extractPhoneNumbers` are functions | `test('exported under extract namespace as extract.phoneNumbers and extract.extractPhoneNumbers')` |
