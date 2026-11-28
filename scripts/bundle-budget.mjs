#!/usr/bin/env node
// A deterministic budget for the initial page and largest route assets.
import { readFileSync, readdirSync, statSync } from 'node:fs'
import { join } from 'node:path'
import { gzipSync } from 'node:zlib'

const dist = join(process.cwd(), 'dist')
const html = readFileSync(join(dist, 'index.html'), 'utf8')
const assetDir = join(dist, 'assets')
const assets = readdirSync(assetDir)
const entry = html.match(/<script[^>]+src="\/?(assets\/[^"]+\.js)"/)?.[1]
if (!entry) {
  console.error('FAIL bundle budget: entry script missing from dist/index.html')
  process.exit(1)
}
const targets = [
  { label:'Initial JavaScript', file:join(dist, entry), maxKB:470 },
  { label:'Initial stylesheet', file:join(assetDir, assets.find(x => /^index-.*\.css$/.test(x)) || ''), maxKB:80 },
  { label:'Grammar route', file:join(assetDir, assets.find(x => /^GrammarScreen-.*\.js$/.test(x)) || ''), maxKB:170 },
  { label:'Vocabulary catalog', file:join(assetDir, assets.find(x => /^words-.*\.js$/.test(x)) || ''), maxKB:350 },
]
let fail = false
for (const item of targets) {
  const source = readFileSync(item.file)
  const kb = source.length / 1000
  const zip = gzipSync(source).length / 1000
  const ok = kb <= item.maxKB
  console.log((ok ? 'PASS' : 'FAIL') + ' budget ' + item.label + ': ' +
    kb.toFixed(1) + ' kB (' + zip.toFixed(1) + ' kB gzip) / ' + item.maxKB + ' kB max')
  if (!ok) fail = true
}
if (fail) process.exit(1)
