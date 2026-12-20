const fs = require('node:fs')
const path = require('node:path')
const { createHash } = require('node:crypto')
const { Script } = require('node:vm')

// Serve dist locally to exercise the project URL. Pages publishes the inner directory.
const out = path.join(__dirname, 'dist', 'medievel-tourne')
const assets = [
  'index.html', 'theme.css', 'three-160.js', 'districts.js', 'realm.js', 'matches.js', 'Three-LICENSE.txt', 'fredoka.woff2', 'Fredoka-LICENSE.txt', 'landscape.js', 'career.js', 'world.js',
  'scenery.js', 'leagues.js', 'circuit.js', 'depth.js', 'trials.js', 'arena.js', 'economy.js', 'social.js', 'grounds.js', 'training.js', 'alley.js', 'pageantry.js', 'season.js', 'knockout.js', 'heritage.js', 'paddock.js', 'explore.js', 'game.js',
  ...['festival', 'country', 'title', 'tiles', 'realm', 'portrait', 'faces', 'emblems', 'banners', 'helms', 'twilight', 'lists', 'lists-portrait', 'lists-wide', 'village', 'village-portrait', 'village-wide'].map(name => 'art/' + name + '.webp'),
  'art/crest.svg', 'jersey-10-latin-400-normal.woff2', 'Jersey10-LICENSE.txt'
]
fs.rmSync(out, { recursive: true, force: true })
fs.mkdirSync(path.join(out, 'art'), { recursive: true })
// Give every local resource a release-specific URL. Reloading the entry
// page after a deployment must not mix stale scripts with the new art.
const hash = createHash('sha256')
const files = assets.map(name => {
  const data = fs.readFileSync(path.join(__dirname, name))
  if (!data.length) throw new Error('Empty file: ' + name)
  hash.update(name).update(data)
  return { name, data }
})
const version = hash.digest('hex').slice(0, 12)
for (const file of files) {
  const { name } = file
  let data = file.data
  if (name !== "three-160.js" && /\.(js|css|html)$/.test(name)) {
    data = data.toString().replace(/(?<=["'(])(?:art\/[\w-]+\.(?:webp|svg)|[\w-]+\.(?:js|css|woff2))(?=["')])/g, url => {
      if (!assets.includes(url)) throw new Error('Missing asset: ' + url)
      return url + '?v=' + version
    })
    if (name.endsWith('.js')) new Script(data, { filename: name })
  }
  fs.writeFileSync(path.join(out, name), data)
}
console.log('Built', version, out)
