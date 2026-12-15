# Spec: Url extraction from a string (#1)
- **Status:** Drafted by AI Analyst
- **Type:** Feature
- **Target Persona:** Software Developer / Integration Engineer

## 1. Business Context & User Story
As a software developer integrating JS helper utilities, I want to extract all valid URLs from an input text string and receive them formatted as Schema.org WebPage JSON-LD objects, so that extracted references can be easily consumed by structured metadata processors and search indexing engines.

## 2. Functional & Technical Requirements
- **URL Extraction:** 
  - Parse arbitrary input text strings to identify all valid `http://` and `https://` URLs.
  - Properly handle URL components including paths, query parameters, trailing slashes, and anchor hashes.
  - Trim surrounding punctuation (e.g., trailing periods, commas, or closing parentheses) that are not part of the legitimate URL syntax.
- **JSON-LD WebPage Formatting:**
  - For each extracted URL, construct a valid Schema.org `WebPage` JSON-LD record.
  - Each record must include:
    - `@context`: `"https://schema.org"`
    - `@type`: `"WebPage"`
    - `@id`: The full normalized URL string.
    - `url`: The full normalized URL string.
- **Output:**
  - Return an array of JSON-LD `WebPage` objects.
  - If no URLs are found, return an empty array `[]`.

## 3. Assumptions & Best-Practice Recommendations
> *The following decisions were inferred using industry best practices. Reviewers may override them during PR review.*
- **Protocol Filtering:** Restrict URL matching to standard web protocols (`http` and `https`) — *Rationale: Non-web protocols like `mailto:`, `ftp:`, `file:`, or internal schemes do not map cleanly to Schema.org `WebPage` entities.*
- **Deduplication:** Automatically deduplicate identical URLs found within the same input string while preserving the first appearance order — *Rationale: Prevents downstream data redundancy when processing unstructured text.*
- **Sanitization & Trailing Punctuation:** Remove trailing punctuation marks (e.g. `.`, `,`, `!`, `?`, `)`) that typically terminate sentences in natural text — *Rationale: Natural language text containing URLs at the end of sentences frequently attaches punctuation to the URL string, causing invalid web targets if left uncleaned.*
- **Input Resilience:** Handle `null`, `undefined`, or empty string inputs gracefully by returning an empty array `[]` rather than crashing, while throwing a standard `TypeError` for invalid data types (e.g. numbers, objects) — *Rationale: Provides developer-friendly behavior in production pipelines while catching strict type mismatches.*

## 4. Edge Cases & Non-Functional Constraints
- **Malformed URLs:** Invalid or incomplete URLs (e.g., `http://`, `https:///path`, missing hostname) must be ignored and excluded from output records.
- **Unicode / IDN Domains:** Unicode characters in domains or path segments should be properly encoded or handled according to standard web URL parsing rules.
- **Performance:** Parsing and extraction must run synchronously with linear O(N) time complexity relative to the input string length, avoiding exponential regular expression backtracking (ReDoS vulnerability).

## 5. Acceptance Criteria
- [ ] Given a text string containing a single HTTP or HTTPS URL, when extracted, then a single JSON-LD Schema.org `WebPage` object is returned containing `@context`, `@type`, `@id`, and `url`.
- [ ] Given a text string containing multiple distinct URLs, when extracted, then an array containing a JSON-LD `WebPage` object for each URL is returned.
- [ ] Given a text string containing duplicate URLs, when extracted, then the returned array contains only unique `WebPage` records without duplicates.
- [ ] Given a text string containing URLs adjacent to sentence punctuation (e.g., `Visit https://example.com.`), when extracted, then the trailing period is stripped from the extracted `url` field.
- [ ] Given a text string with no valid URLs, when extracted, then an empty array `[]` is returned.
- [ ] Given an empty string, `null`, or `undefined` input, when extracted, then an empty array `[]` is returned.
