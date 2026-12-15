import { readdirSync, readFileSync, writeFileSync } from 'node:fs'
import { join, relative, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

export const BRAND_CSS = '<link rel="stylesheet" href="/brand/koko-brand.css" />'
const logo = '<a class="koko-brand" href="https://kokokikaku.com/" target="_blank" rel="noopener"><img src="/brand/koko-mascot.webp" alt="" width="40" height="40" /><img src="/brand/koko-wordmark.webp" alt="ここ企画" width="81" height="33" /></a>'
const legacy = '企画・開発・運営：<a href="https://kokokikaku.com/">ここ企画</a>'
const stamp = '<!-- operator-brand:start -->企画・開発・運営：' + logo + '<span class="koko-brand-print" hidden>ここ企画</span><!-- operator-brand:end -->'
const stampPattern = /<!-- operator-brand:start -->[\s\S]*?<!-- operator-brand:end -->/
export const publicRoot = fileURLToPath(new URL('../public/', import.meta.url))

export function htmlFiles(dir = publicRoot) {
  return readdirSync(dir, { withFileTypes: true }).flatMap(entry => {
    const path = join(dir, entry.name)
    if (entry.isDirectory()) return htmlFiles(path)
    if (!entry.name.endsWith('.html') || /^google[\da-f]+\.html$/i.test(entry.name)) return []
    return [path]
  }).sort()
}

export function applyOperatorBrand(html) {
  const footer = /<footer\b[\s\S]*?<\/footer>/i
  if (!footer.test(html)) throw new Error('運営者表記のフッターがありません')
  const out = html.replace(footer, block => {
    if (stampPattern.test(block)) return block.replace(stampPattern, stamp)
    if (block.split(legacy).length !== 2) throw new Error('運営者表記が一意ではありません。既存フッターの表記を確認してください')
    return block.replace(legacy, stamp)
  })
  if (out.includes(BRAND_CSS)) return out
  if (!/<\/head>/i.test(out)) throw new Error('head の閉じタグがありません')
  return out.replace(/<\/head>/i, BRAND_CSS + '\n</head>')
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const write = process.argv.includes('--write')
  let changed = 0
  for (const file of htmlFiles()) {
    const src = readFileSync(file, 'utf8')
    const next = applyOperatorBrand(src)
    if (src === next) continue
    changed += 1
    console.log(relative(publicRoot, file))
    if (write) writeFileSync(file, next)
  }
  console.log(write ? '更新ページ: ' + changed : '運営者ロゴの未反映ページ: ' + changed)
  if (!write && changed) process.exitCode = 1
}
