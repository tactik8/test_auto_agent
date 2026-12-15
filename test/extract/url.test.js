import { test, describe } from 'node:test'
import assert from 'node:assert'
import { extractUrls } from '../../src/extract/src/url.js'
import { extract } from '../../src/extract/index.js'

describe('extractUrls', () => {
  test('extracts HTTP and HTTPS URLs into Schema.org WebPage JSON-LD objects', () => {
    const input = 'Visit https://example.com/page and http://test.org'
    const result = extractUrls(input)
    assert.deepStrictEqual(result, [
      {
        '@context': 'https://schema.org',
        '@type': 'WebPage',
        url: 'https://example.com/page'
      },
      {
        '@context': 'https://schema.org',
        '@type': 'WebPage',
        url: 'http://test.org/'
      }
    ])
  })

  test('deduplicates identical URLs in input text', () => {
    const input = 'Link: https://example.com/page and again https://example.com/page'
    const result = extractUrls(input)
    assert.deepStrictEqual(result, [
      {
        '@context': 'https://schema.org',
        '@type': 'WebPage',
        url: 'https://example.com/page'
      }
    ])
  })

  test('cleans trailing punctuation and handles enclosed parentheses', () => {
    const input = 'Check (https://example.com/path). Also https://domain.com/item, and https://wiki.org/foo(bar)'
    const result = extractUrls(input)
    assert.deepStrictEqual(result, [
      {
        '@context': 'https://schema.org',
        '@type': 'WebPage',
        url: 'https://example.com/path'
      },
      {
        '@context': 'https://schema.org',
        '@type': 'WebPage',
        url: 'https://domain.com/item'
      },
      {
        '@context': 'https://schema.org',
        '@type': 'WebPage',
        url: 'https://wiki.org/foo(bar)'
      }
    ])
  })

  test('returns empty array [] when string has no valid HTTP/HTTPS URLs', () => {
    const input = 'Just plain text with no links or ftp://invalid.com'
    const result = extractUrls(input)
    assert.deepStrictEqual(result, [])
  })

  test('safely returns [] for non-string or empty inputs', () => {
    assert.deepStrictEqual(extractUrls(null), [])
    assert.deepStrictEqual(extractUrls(undefined), [])
    assert.deepStrictEqual(extractUrls(123), [])
    assert.deepStrictEqual(extractUrls({}), [])
    assert.deepStrictEqual(extractUrls([]), [])
    assert.deepStrictEqual(extractUrls(''), [])
    assert.deepStrictEqual(extractUrls('   '), [])
  })

  test('exported under extract namespace as extract.urls and extract.extractUrls', () => {
    assert.strictEqual(typeof extract.urls, 'function')
    assert.strictEqual(typeof extract.extractUrls, 'function')
    assert.strictEqual(extract.urls, extractUrls)
    assert.strictEqual(extract.extractUrls, extractUrls)
  })
})
