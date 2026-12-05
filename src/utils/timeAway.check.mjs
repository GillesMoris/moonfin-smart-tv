// Self-check for asking who's watching after time away: node src/utils/timeAway.check.mjs
import assert from 'node:assert/strict'
import { asksWhoIsWatching } from './timeAway.js'

const left = Date.UTC(2026, 11, 5, 20)
assert.equal(asksWhoIsWatching(left, left + 2 * 86400000, 'never'), false, 'never keeps the user')
assert.equal(asksWhoIsWatching(left, left, '0'), true, 'every time asks after a moment away')
assert.equal(asksWhoIsWatching(left, left + 4 * 60000, '5'), false)
assert.equal(asksWhoIsWatching(left, left + 5 * 60000, '5'), true)
assert.equal(asksWhoIsWatching(null, left, '0'), false, 'nothing to ask about without a time away')
console.log('timeAway checks passed')
