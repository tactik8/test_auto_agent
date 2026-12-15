# Implementation Blueprint - Issue #6: Extract Phone Numbers from String

## Executive Summary
This blueprint defines the architecture, file-by-file changes, and test suite required to implement the phone number extraction module (`src/extract/src/phone.js`) and expose it through the `extract` namespace (`src/extract/index.js` and `src/index.js`).

The module parses raw string inputs, identifies candidate international and NANP (North American Numbering Plan) phone numbers, cleans surrounding punctuation and enclosing quotes/brackets, normalizes numbers to standard formatted strings with international prefixes, deduplicates duplicates, and formats results as Schema.org `ContactPoint` JSON-LD objects.

---

## Technical Specifications & Architecture

### Data Models & Contracts

#### `ContactPoint` JSON-LD Object
Each extracted phone number is returned in the following structure:
```json
{
  "@context": "https://schema.org",
  "@type": "ContactPoint",
  "telephone": "+15551234567"
}
```

#### Phone Number Formats Supported
- **International Numbers:** Leading `+` followed by country code and subscriber digits (7 to 15 digits total, e.g., `+44 20 7946 0958` -> `+442079460958`).
- **NANP (US/Canada) 10-digit Numbers:** `(555) 123-4567`, `555-123-4567`, `555.123.4567` -> `+15551234567`.
- **NANP 11-digit Numbers:** `1-555-123-4567` -> `+15551234567`.

#### False Positive Exclusions
- ISO date strings like `YYYY-MM-DD` or `DD-MM-YYYY` (e.g. `2026-12-15`).
- Strings shorter than 7 digits or longer than 15 digits after removing non-digit characters.

---

## File-by-File Implementation Plan

### 1. `src/extract/src/phone.js` (CREATE / MODIFY)

**Responsibility:** Core candidate extraction, cleaning, normalization, and JSON-LD mapping logic.

#### Functions & Signatures

1. **`cleanPhoneCandidate(raw: string): string`**
   - **Input:** Raw matched candidate string from regex.
   - **Logic:**
     - Trims leading whitespace and surrounding quotes (`"`, `'`), colons (`:`), semicolons (`;`), commas (`,`), periods (`.`), exclamation marks (`!`), question marks (`?`), and brackets (`[`).
     - Checks bracket and parentheses depth. If trailing `)` or `]` is unmatched, removes it.
   - **Output:** Cleaned candidate string.

2. **`normalizePhoneNumber(candidate: string): string | null`**
   - **Input:** Cleaned candidate string.
   - **Logic:**
     - Checks if candidate matches date patterns (`/^\d{4}[-/. ]\d{1,2}[-/. ]\d{1,2}$/` or `^\d{1,2}[-/. ]\d{1,2}[-/. ]\d{4}$`). Returns `null` if matched.
     - Strips all non-digit characters `\D` to get raw digits.
     - Rejects if digit length < 7 or > 15.
     - If candidate started with `+`, returns `'+' + digits`.
     - If 10 digits (NANP), returns `'+1' + digits`.
     - If 11 digits starting with `1`, returns `'+' + digits`.
     - Otherwise returns `'+' + digits`.
   - **Output:** Standard formatted telephone string or `null`.

3. **`extractPhoneNumbers(text: string): Array<{ "@context": string, "@type": string, "telephone": string }>`** (Named & Default Export)
   - **Input:** Raw input text containing phone numbers.
   - **Logic:**
     - Guard clause: if `typeof text !== 'string'` or `!text.trim()`, return `[]`.
     - Regex matching: `/(?:\+(?:[0-9][\s\-\.\(\)]*){7,15}[0-9]|(?:\+?1[\s\-\.]*)?(?:\([0-9]{3}\)|[0-9]{3})[\s\-\.]*[0-9]{3}[\s\-\.]*[0-9]{4})\b/g`.
     - Loop through matches, pass each to `normalizePhoneNumber`.
     - Track unique normalized phone numbers using a `Set` to prevent duplicate results.
     - Return array of `ContactPoint` JSON-LD objects.

---

### 2. `src/extract/index.js` (MODIFY)

**Responsibility:** Export phone extraction functions under `extract` namespace.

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

### 3. `package.json` (MODIFY)

**Responsibility:** Configure npm test command to execute Node.js native test runner.

- Change `"test"` script to `"node --test"`.

---

### 4. `test/extract/phone.test.js` (CREATE / MODIFY)

**Responsibility:** Comprehensive unit test suite using `node:test` and `node:assert`.

#### Test Coverage Plan

| Test Case | Inputs | Expected Output |
| :--- | :--- | :--- |
| **International & NANP Extraction** | `'Call us at +1 555-123-4567 or UK +44 20 7946 0958 or France +33 1 42 68 53 00 or US (555) 987-6543'` | Array with 4 `ContactPoint` objects containing normalized telephone numbers `+15551234567`, `+442079460958`, `+33142685300`, `+15559876543`. |
| **Deduplication** | `'Call +1 (555) 019-2834 or 555-019-2834 or 1-555-019-2834'` | Single `ContactPoint` object with `+15550192834`. |
| **Punctuation & Quotes Cleaning** | `'Contact support at +1-555-123-4567. Also "555-987-6543"!'` | Array with `+15551234567` and `+15559876543`. |
| **Date & Invalid Format Filtering** | `'Today is 2026-12-15 and the zip code is 90210.'` | `[]` |
| **Input Validation & Safety** | `null`, `undefined`, `123`, `{}`, `[]`, `''`, `'   '` | `[]` |
| **Module Export Namespace** | Check `extract.phoneNumbers` and `extract.extractPhoneNumbers` | Function identity equality assertions. |

---

## Verification & Execution Commands

### Test Execution Command
```bash
node --test test/extract/phone.test.js
```
or run full test suite:
```bash
npm test
```
