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
