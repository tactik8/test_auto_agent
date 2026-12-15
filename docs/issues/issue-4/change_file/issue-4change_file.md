# Implementation Changes: Issue #4
- **Branch:** `specs/issue-4`
- **Status:** Completed

## Summary of Changes
- Created `extractUrls` utility function in `src/extract/src/url.js` to extract HTTP/HTTPS URLs from raw text strings and return Schema.org `WebPage` JSON-LD objects.
- Modified `src/extract/index.js` to export `extractUrls` under the `extract` namespace (`extract.urls` and `extract.extractUrls`).
- Implemented unit tests in `test/extract/url.test.js` covering valid URL extraction, prose punctuation trimming, deduplication, non-string/empty input handling, and namespace export verification.

## Files Modified / Created
- `src/extract/src/url.js` (`CREATE`): Implemented URL candidate matching using ReDoS-safe regex (`/\bhttps?:\/\/[^\s"<>]+/gi`), trailing punctuation trimming with balanced parenthesis/bracket matching, candidate validation via `URL`, deduplication with `Set`, and Schema.org `WebPage` JSON-LD formatting (`@context: "https://schema.org"`, `@type: "WebPage"`, `url`).
- `src/extract/index.js` (`MODIFY`): Re-exported `extractUrls` as `urls` and `extractUrls` on the `extract` export object.
- `test/extract/url.test.js` (`CREATE`): Added unit test suite using Node native `node:test` and `node:assert` testing framework covering all blueprint acceptance criteria.

## Deviations from Blueprint
- None.
