import * as email from './src/email.js'
import { extractUrls } from './src/url.js'

export const extract = {
  email,
  urls: extractUrls,
  extractUrls
}

export default extract
