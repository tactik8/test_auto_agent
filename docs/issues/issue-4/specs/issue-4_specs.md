# Spec: Url extraction from a string (#4)
- **Status:** Drafted by AI Analyst
- **Type:** Feature
- **Target Persona:** Software Developer / System Integrator

## 1. Business Context & User Story
As a developer using the `test_auto_agent` library, I want a utility function to extract all valid URLs from an arbitrary input text string and format each extracted URL into a Schema.org `WebPage` JSON-LD object, so that downstream data processing pipelines can ingest structured linked data standard representations of web links without manual parsing.

## 2. Functional & Technical Requirements
- **Namespace Placement:** Function MUST be exported under the `extract` namespace (e.g. `extract.urls` or `extractUrls` in `src/extract/`).
- **Input Parameters:** Accepts a `text` parameter (expected string containing raw text with zero or more embedded URLs).
- **Output Data Structure:** Returns an Array of Schema.org `WebPage` JSON-LD objects.
  Each record MUST adhere to the following schema:
  ```json
  {
    "@context": "https://schema.org",
    "@type": "WebPage",
    "url": "https://example.com/path"
  }
  ```
- **URL Pattern Matching & Parsing:**
  - Extracts absolute URLs starting with `http://` or `https://`.
  - Cleans and strips trailing punctuation (such as `.`, `,`, `!`, `?`, `)`, `]`, `"`, `'`) appended at the end of URLs in natural text.
- **Deduplication:**
  - Normalizes and deduplicates detected URLs, returning one unique `WebPage` record per distinct URL found in the input string.

## 3. Assumptions & Best-Practice Recommendations
> *The following decisions were inferred using industry best practices. Reviewers may override them during PR review.*
- **Namespace Alignment:** Placed within the `extract` namespace — *Rationale: Standardizes function organization with existing project structure described in README.md.*
- **JSON-LD Schema Compliance:** Uses `@context: "https://schema.org"` and `@type: "WebPage"` — *Rationale: Represents standard WebPage entity structure in Schema.org JSON-LD notation.*
- **Deduplication:** Duplicate URLs within the same string are filtered out — *Rationale: Prevents redundant JSON-LD records in downstream graph processing.*
- **Graceful Input Handling:** Non-string inputs (`null`, `undefined`, numbers, objects) return an empty array `[]` — *Rationale: Defensive programming prevents unhandled runtime exceptions in data pipelines.*
- **Punctuation Trimming:** Trailing punctuation attached to URLs in prose is automatically stripped — *Rationale: Common prose patterns (e.g., "visit https://example.com.") include sentence-ending punctuation that is not part of the URL.*

## 4. Edge Cases & Non-Functional Constraints
- **Empty or Non-String Input:** Input of type non-string or empty string returns `[]`.
- **No URLs Found:** Strings containing text without HTTP/HTTPS links return `[]`.
- **Complex & Punctuation-Enclosed URLs:** Handles URLs inside parentheses `(https://example.com)` or trailing periods `https://example.com.`.
- **ReDoS Safety:** Uses safe, non-backtracking URL regex patterns to prevent algorithmic complexity vulnerabilities on large inputs.

## 5. Acceptance Criteria
- [ ] Given a string containing one or more valid URLs, when the extraction function is called, then it returns an array of Schema.org `WebPage` JSON-LD objects containing `@context`, `@type`, and `url`.
- [ ] Given a string with duplicate URLs, when called, then it returns deduplicated `WebPage` JSON-LD records.
- [ ] Given a string with prose text containing URLs with trailing punctuation or enclosed in parentheses, when called, then the URL property in the returned objects is properly cleaned.
- [ ] Given a string containing no URLs, when called, then it returns an empty array `[]`.
- [ ] Given invalid or non-string inputs (`null`, `undefined`, `123`, `{}`), when called, then it safely returns `[]`.
