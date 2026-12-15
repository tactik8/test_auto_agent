# Spec: A function to extract phone numbers from string. (#6)
- **Status:** Drafted by AI Analyst
- **Type:** Feature
- **Target Persona:** Developer / System Integration Specialist

## 1. Business Context & User Story
As a developer or system integrator, I want a utility function to extract phone numbers from arbitrary text input, so that raw textual content (such as customer communications, notes, or form submissions) can be automatically parsed for actionable contact phone numbers.

## 2. Functional & Technical Requirements
- **Extraction Logic:** Parse input text strings and identify valid phone number patterns, supporting:
  - International E.164 format (e.g., `+14155552671`, `+442071234567`)
  - Standard national formats with separators (e.g., `(415) 555-2671`, `415-555-2671`, `415.555.2671`, `415 555 2671`)
  - Numbers with optional country codes (e.g., `+1-800-555-0199`)
  - Extension notations where present (e.g., `ext. 1234`, `x1234`)
- **Return Value:** Return an ordered list/array of extracted phone number strings.
- **Normalization Option / Default Output:** Return numbers cleaned/standardized (e.g., E.164 format where country code is determinable, or cleaned digit representation) along with original matched text or as formatted strings.
- **Empty / Invalid Input Handling:**
  - If input is empty, `null`, or contains no valid phone numbers, return an empty list/array.
  - If input is not a string, handle gracefully (e.g., return an empty list or raise appropriate type error depending on language conventions).

## 3. Assumptions & Best-Practice Recommendations
> *Inferred using industry best practices. Reviewers may override during PR review.*
- **International & Regional Coverage:** Standardize default parsing to support ITU-T E.164 standards alongside standard North American (NANP) and major international formats. — *Rationale: Modern applications frequently handle international communications, and E.164 provides unambiguous representation.*
- **Extension & Formatting Handling:** Retain or capture extension indicators (e.g., `ext`, `x`) when present directly following a phone number. — *Rationale: Extension digits are vital for corporate and PBX contact numbers.*
- **Deduplication:** Provide distinct matching by default or preserve order while avoiding duplicate identical extractions from the same string. — *Rationale: Duplicate phone numbers in text blocks create redundant downstream processing.*
- **Minimum Digit Length:** Ignore sequences of digits shorter than 7 digits (unless prefixed with a valid international country code) to avoid false positives with dates, IDs, or postal codes. — *Rationale: Prevents misidentifying zip codes, order IDs, or dates as phone numbers.*

## 4. Edge Cases & Non-Functional Constraints
- **False Positives:** Text containing credit card numbers, timestamps, IP addresses, or long numeric strings (e.g., ISBNs, UUIDs) must not be incorrectly matched as phone numbers.
- **Performance:** Extraction must execute efficiently with $O(N)$ time complexity relative to input text length, avoiding catastrophic backtracking in regular expressions.
- **Unicode / Multi-byte Characters:** Support common non-breaking spaces or multi-byte dash variants (e.g., en-dash `–`, em-dash `—`) used as separators.

## 5. Acceptance Criteria
- [ ] Given a text string containing E.164 formatted numbers (e.g., `Call me at +14155552671`), when the extraction function is executed, then it returns `["+14155552671"]`.
- [ ] Given a text string containing standard formatted US numbers (e.g., `Office: (800) 555-0199, Direct: 415-555-2671`), when executed, then both phone numbers are extracted correctly.
- [ ] Given a text string with extensions (e.g., `Reach out at 555-0199 ext. 432`), when executed, then the extension information is included or parsed appropriately.
- [ ] Given text with non-phone numbers (e.g., `Zip code 90210 and IP 192.168.1.1`), when executed, then no phone numbers are returned.
- [ ] Given empty string or `null` input, when executed, then an empty array/list is returned without throwing an unhandled exception.
