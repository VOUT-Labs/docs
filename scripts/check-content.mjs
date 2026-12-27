import assert from 'node:assert/strict'
import { readdirSync, readFileSync, existsSync } from 'node:fs'
import path from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'

const root = fileURLToPath(new URL('../', import.meta.url))
const content = path.join(root, 'content')
const files = readdirSync(content, { recursive: true }).filter(file => file.endsWith('.md'))
const routeOf = file => `/${file.replace(/\.md$/, '').replace(/(^|\/)index$/, '')}`.replace(/\/$/, '') || '/'
const pages = new Map(files.map(file => [routeOf(file), file]))
let links = 0
let words = 0

for (const file of files) {
  const source = readFileSync(path.join(content, file), 'utf8')
  const name = `content/${file}`
  assert.match(source, /^---\ntitle: .+\ndescription: .+\n---\n/, `${name}: missing page metadata`)
  assert.equal((source.match(/^# /gm) || []).length, 1, `${name}: expected one H1`)
  assert.equal((source.match(/^```/gm) || []).length % 2, 0, `${name}: unclosed code fence`)
  assert.doesNotMatch(source, /\/Users\/|127\.0\.0\.1|localhost|github\.com\/[\w.-]+\/VOUT(?![\w-])|-----BEGIN/i, `${name}: private or local material in public content`)
  words += source.replace(/^---[\s\S]*?---\n/, '').split(/\s+/).filter(Boolean).length

  for (const [, href] of source.matchAll(/\[[^\]]+\]\(([^\s)]+)\)/g)) {
    if (!href.startsWith('/')) continue
    links++
    const route = href.split(/[?#]/)[0].replace(/\/$/, '') || '/'
    assert.ok(pages.has(route) || existsSync(path.join(root, 'public', route)), `${name}: broken link ${href}`)
  }
}

for (const file of readdirSync(content, { recursive: true }).filter(file => file.endsWith('_meta.js'))) {
  const directory = path.dirname(path.join(content, file))
  const { default: metadata } = await import(pathToFileURL(path.join(content, file)))
  const declared = new Set(Object.keys(metadata))
  for (const key of declared) {
    // A header tab that only links elsewhere has no page of its own.
    const linkTab = typeof metadata[key] === 'object' && typeof metadata[key].href === 'string'
    if (linkTab) {
      assert.ok(metadata[key].href.startsWith('/'), `${file}: ${key} must link inside the site`)
      continue
    }
    assert.ok(existsSync(path.join(directory, `${key}.md`)) || existsSync(path.join(directory, key, '_meta.js')), `${file}: missing page or section ${key}`)
  }
  for (const entry of readdirSync(directory, { withFileTypes: true })) {
    if (entry.name === '_meta.js') continue
    const key = entry.isDirectory() ? entry.name : entry.name.replace(/\.md$/, '')
    assert.ok(declared.has(key), `${file}: ${entry.name} is absent from navigation`)
  }
}

console.log(`Checked ${files.length} pages, ${links} internal links and all navigation entries (${words.toLocaleString()} words).`)
