// Self-check for the Seerr regions and age rating: node src/utils/seerrStreaming.check.mjs
import assert from 'node:assert/strict'
import { discoverRegion, parentalRating } from './seerrStreaming.js'

assert.equal(discoverRegion({ settings: { discoverRegion: 'GB' } }, { discoverRegion: 'DE' }), 'GB')
assert.equal(discoverRegion({ settings: { discoverRegion: ' ' } }, { discoverRegion: 'DE' }), 'DE', 'a blank user setting counts as none')
assert.equal(discoverRegion(null, null), 'US')

// A movie takes the country's first release with a rating, skipping blank ones and other countries.
const movie = {
  releases: {
    results: [
      { iso_3166_1: 'GB', release_dates: [{ certification: '15' }] },
      { iso_3166_1: 'US', release_dates: [{ certification: '' }, { certification: ' PG-13 ' }, { certification: 'R' }] },
    ],
  },
}
assert.equal(parentalRating(movie, 'US'), 'PG-13')
assert.equal(parentalRating(movie, 'GB'), '15')
assert.equal(parentalRating(movie, 'FR'), null)

const show = { contentRatings: { results: [{ iso_3166_1: 'DE', rating: '' }, { iso_3166_1: 'US', rating: 'TV-MA' }] } }
assert.equal(parentalRating(show, 'US'), 'TV-MA')
assert.equal(parentalRating(show, 'DE'), null)

// Silo sends one rating and no regional lists.
assert.equal(parentalRating({ contentRating: 'TV-14' }, 'GB'), 'TV-14')
assert.equal(parentalRating({ contentRatings: { results: [{ iso_3166_1: 'US', rating: 'TV-PG' }] }, contentRating: 'TV-14' }, 'US'), 'TV-PG')
assert.equal(parentalRating(null, 'US'), null)

console.log('seerrStreaming checks passed')

// The household's own services: Seerr's subscription ones plus Moonbase's free ones, own first.
import { freeOffers, withOwnServices } from './seerrStreaming.js'
const netflix = { id: 8, name: 'Netflix' }
const disney = { id: 337, name: 'Disney Plus' }
const vrt = { id: 312, name: 'VRT MAX' }
assert.deepEqual(withOwnServices([disney, netflix], [vrt], [8], false).map((p) => [p.name, p.own, p.free]),
  [['Netflix', true, false], ['Disney Plus', false, false], ['VRT MAX', false, true]])
assert.deepEqual(withOwnServices([netflix], [vrt], [], true).filter((p) => p.own).map((p) => p.id), [312],
  'free services count when the admin says so')
assert.equal(withOwnServices([netflix], [{ ...netflix }], [], false).length, 1, 'a service Seerr lists is not repeated')
assert.deepEqual(freeOffers({ success: true, free: [vrt], ads: [vrt, { id: 1909, name: 'VTM GO' }] }).map((p) => p.id), [312, 1909])
assert.deepEqual(freeOffers({ success: false }), [])
