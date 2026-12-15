# Spec: A function to extract phone numbers from string. (#6)
- **Status:** Drafted by AI Analyst
- **Type:** Feature
- **Target Persona:** Software Developer / System Integrator

## 1. Business Context & User Story
As a developer using the `test_auto_agent` library, I want a utility function to extract all valid phone numbers from an arbitrary input text string and format each extracted phone number into a Schema.org `ContactPoint` JSON-LD object, so that downstream data ingestion pipelines can consume normalized contact telephone information in standard linked data format without manual regex parsing.

## 2. Functional & Technical Requirements
- **Namespace Placement:** Function MUST be exported under the `extract` namespace (e.g., `extract.phoneNumbers` or `extractPhoneNumbers` in `src/extract/`).
- **Input Parameters:** Accepts a `str` (or `text`) parameter (expected string containing raw text with zero or more embedded phone numbers).
- **Output Data Structure:** Returns an Array of Schema.org `ContactPoint` JSON-LD objects.
  Each record MUST adhere to the following schema:
  ```json
  {
    "@context": "https://schema.org",
    "@type": "ContactPoint",
    "telephone": "+15551234567"
  }
  ```
- **Phone Pattern Matching & Normalization:**
  - Extracts international phone numbers with country codes (e.g., `+1 555-123-4567`, `+44 20 7946 0958`, `+33 1 42 68 53 00`).
  - Extracts standard North American Numbering Plan (NANP) phone number formats (e.g., `(555) 123-4567`, `555-123-4567`, `555.123.4567`, `1-555-123-4567`).
  - Cleans and strips sentence-ending or surrounding punctuation (such as `.`, `,`, `!`, `?`, `"`, `'`, closing brackets/parentheses not belonging to the phone number).
  - Normalizes numbers into clean standard formatted strings (e.g., E.164 international digits or standardized telephone strings).
- **Deduplication:**
  - Normalizes and deduplicates detected phone numbers, returning one unique `ContactPoint` record per distinct telephone number found in the input text.

## 3. Assumptions & Best-Practice Recommendations
> *The following decisions were inferred using industry best practices. Reviewers may override them during PR review.*
- **Namespace Alignment:** Placed within the `extract` namespace — *Rationale: Standardizes function organization with existing project structure (`src/extract/` module exports) and convention set in README.md and Issue #4.*
- **JSON-LD Schema Compliance:** Uses `@context: "https://schema.org"` and `@type: "ContactPoint"` with `telephone` property — *Rationale: Aligns with Schema.org linked data standards for contact telephone numbers used across the repository.*
- **Deduplication:** Duplicate phone numbers within the same input string (even if formatted differently) are deduplicated after normalization — *Rationale: Prevents redundant records in downstream graph/database ingestion pipelines.*
- **Graceful Input Handling:** Non-string inputs (`null`, `undefined`, numbers, objects) or empty strings return an empty array `[]` — *Rationale: Defensive programming prevents unhandled runtime exceptions in caller applications.*
- **Punctuation Trimming:** Trailing or surrounding prose punctuation attached to numbers is automatically stripped — *Rationale: Sentences in raw text frequently end with periods or enclose numbers in parentheses (e.g., "Call us at +1-555-019-2834.").*

## 4. Edge Cases & Non-Functional Constraints
- **Empty or Non-String Input:** Input of type non-string (`null`, `undefined`, `123`, `{}`) or empty string returns `[]`.
- **No Phone Numbers Found:** Strings containing text without recognizable phone numbers return `[]`.
- **Non-Phone Numeric Sequences:** Ignores standard dates (`2026-12-15`), zip codes (`90210`), or pure numeric IDs that do not fit phone pattern structures.
- **ReDoS Safety:** Uses safe, non-backtracking regex patterns to prevent algorithmic complexity vulnerabilities on large inputs.

## 5. Acceptance Criteria
- [ ] Given a string containing one or more valid phone numbers in international or national formats, when the extraction function is called, then it returns an array of Schema.org `ContactPoint` JSON-LD objects containing `@context`, `@type`, and `telephone`.
- [ ] Given a string with duplicate phone numbers in varied formats (e.g. `+1 (555) 019-2834` and `555-019-2834`), when called, then it returns deduplicated `ContactPoint` JSON-LD records.
- [ ] Given a string with prose text containing phone numbers with sentence-ending punctuation or quotes (e.g., "Contact support at +1-555-123-4567."), when called, then the `telephone` property in the returned object is properly cleaned.
- [ ] Given a string containing no phone numbers or non-phone numbers like dates, when called, then it returns an empty array `[]`.
- [ ] Given invalid or non-string inputs (`null`, `undefined`, `123`, `{}`), when called, then it safely returns `[]`.
