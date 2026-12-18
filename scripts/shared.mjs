import fs from 'node:fs'
import { execFileSync } from 'node:child_process'
import { build } from 'esbuild'
import { fileURLToPath } from 'node:url'

process.chdir(fileURLToPath(new URL('../',import.meta.url)))
export const read = name => fs.readFileSync(name, 'utf8')
export const catalog = JSON.parse(read('src/catalog.json'))
export const glassLicense = read('licenses/glass-license.txt')
export const glassPath = entry => 'src/glass/' + entry.source.split('liquid-glass/')[1]

export function utilities() {
  const cli='node_modules/@tailwindcss/cli/'
  const bin=JSON.parse(read(cli+'package.json')).bin.tailwindcss
  return execFileSync(process.execPath, [cli+bin, '-i', 'src/tail.css', '--minify'], {encoding:'utf8',stdio:['ignore','pipe','inherit']})
}

export const bundle = options => build({
  bundle:true, format:'esm', minify:true, jsx:'automatic', legalComments:'inline',
  define:{'process.env.NODE_ENV':'"production"'},
  external:['./sources.js'],
  ...options
})
