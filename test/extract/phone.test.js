import assert from 'node:assert'
import { extractPhoneNumbers } from '../../src/extract/src/phone.js'
import { extract } from '../../src/extract/index.js'

function test(name, fn) {
  try {
    fn()
    console.log(`✔ ${name}`)
  } catch (err) {
    console.error(`✖ ${name}`)
    throw err
  }
}

function describe(name, fn) {
  console.log(`\n${name}`)
  fn()
}

describe('extractPhoneNumbers', () => {
  test('extracts international and NANP phone numbers into ContactPoint JSON-LD objects', () => {
    const input = 'Call us at +1 555-123-4567 or UK +44 20 7946 0958 or France +33 1 42 68 53 00 or US (555) 987-6543'
    const result = extractPhoneNumbers(input)
    assert.deepStrictEqual(result, [
      {
        '@context': 'https://schema.org',
        '@type': 'ContactPoint',
        telephone: '+15551234567'
      },
      {
        '@context': 'https://schema.org',
        '@type': 'ContactPoint',
        telephone: '+442079460958'
      },
      {
        '@context': 'https://schema.org',
        '@type': 'ContactPoint',
        telephone: '+33142685300'
      },
      {
        '@context': 'https://schema.org',
        '@type': 'ContactPoint',
        telephone: '+15559876543'
      }
    ])
  })

  test('deduplicates phone numbers in varied formats', () => {
    const input = 'Call +1 (555) 019-2834 or 555-019-2834 or 1-555-019-2834'
    const result = extractPhoneNumbers(input)
    assert.deepStrictEqual(result, [
      {
        '@context': 'https://schema.org',
        '@type': 'ContactPoint',
        telephone: '+15550192834'
      }
    ])
  })

  test('cleans trailing punctuation and quotes from phone numbers', () => {
    const input = 'Contact support at +1-555-123-4567. Also "555-987-6543"!'
    const result = extractPhoneNumbers(input)
    assert.deepStrictEqual(result, [
      {
        '@context': 'https://schema.org',
        '@type': 'ContactPoint',
        telephone: '+15551234567'
      },
      {
        '@context': 'https://schema.org',
        '@type': 'ContactPoint',
        telephone: '+15559876543'
      }
    ])
  })

  test('returns [] for text without phone numbers or containing dates', () => {
    const input = 'Today is 2026-12-15 and the zip code is 90210 with no phone numbers.'
    const result = extractPhoneNumbers(input)
    assert.deepStrictEqual(result, [])
  })

  test('safely returns [] for non-string or empty inputs', () => {
    assert.deepStrictEqual(extractPhoneNumbers(null), [])
    assert.deepStrictEqual(extractPhoneNumbers(undefined), [])
    assert.deepStrictEqual(extractPhoneNumbers(123), [])
    assert.deepStrictEqual(extractPhoneNumbers({}), [])
    assert.deepStrictEqual(extractPhoneNumbers([]), [])
    assert.deepStrictEqual(extractPhoneNumbers(''), [])
    assert.deepStrictEqual(extractPhoneNumbers('   '), [])
  })

  test('exported under extract namespace as extract.phoneNumbers and extract.extractPhoneNumbers', () => {
    assert.strictEqual(typeof extract.phoneNumbers, 'function')
    assert.strictEqual(typeof extract.extractPhoneNumbers, 'function')
    assert.strictEqual(extract.phoneNumbers, extractPhoneNumbers)
    assert.strictEqual(extract.extractPhoneNumbers, extractPhoneNumbers)
  })
})
