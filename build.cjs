const fs = require('node:fs')
const path = require('node:path')
const { Script } = require('node:vm')

// Serve dist locally to exercise the project URL. Pages publishes the inner directory.
const out = path.join(__dirname, 'dist', 'medievel-tourne')
const assets = [
  'index.html', 'theme.css', 'landscape.js', 'career.js', 'world.js',
  'scenery.js', 'leagues.js', 'circuit.js', 'depth.js', 'trials.js', 'arena.js', 'economy.js', 'social.js', 'game.js',
  ...['festival', 'country', 'title', 'tiles', 'realm', 'portrait'].map(name => 'art/' + name + '.webp'),
  'jersey-10-latin-400-normal.woff2', 'Jersey10-LICENSE.txt'
]
fs.rmSync(out, { recursive: true, force: true })
fs.mkdirSync(path.join(out, 'art'), { recursive: true })
for (const name of assets) {
  const data = fs.readFileSync(path.join(__dirname, name))
  if (!data.length) throw new Error('Empty file: ' + name)
  if (name.endsWith('.js')) new Script(data.toString(), { filename: name })
  fs.writeFileSync(path.join(out, name), data)
}
console.log('Built', out)
