'use strict'
const assert = require('node:assert/strict')
const {timestamp} = require('../schedule')

module.exports = async function standalone(api, platform) {
  const [md, section, dir, key, slot] = process.argv.slice(2)
  const collection = process.env.ATS_COLLECTION?.trim()
  if (platform !== 'bili' || slot !== undefined) timestamp(slot)
  assert(platform === 'bili' || collection, 'Set ATS_COLLECTION to an existing collection')
  const copy = api.parse(md, section)
  const browser = await require('puppeteer-core').connect({
    browserURL: 'http://127.0.0.1:9222', defaultViewport: null, protocolTimeout: 90000
  })
  try {
    await api.fill(await browser.newPage(), copy, dir, key, slot, collection)
  } finally {
    browser.disconnect()
  }
}
