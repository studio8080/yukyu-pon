import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
// @ts-expect-error JS is also used by the stand-alone footer stamping command.
import { applyOperatorBrand, BRAND_CSS, htmlFiles } from '../../tools/sync-operator-brand.mjs'

describe('existing official operator brand', () => {
  it('is up to date on all public pages, including nested editorial pages and 404', () => {
    const files: string[] = htmlFiles()
    expect(files.some(path => path.endsWith('404.html'))).toBe(true)
    expect(files.filter(path => /[/\\]articles[/\\]/.test(path)).length).toBeGreaterThan(1)
    for (const file of files) {
      const html = readFileSync(file, 'utf8')
      expect(applyOperatorBrand(html), file).toBe(html)
      expect(html.split('class="koko-brand"').length - 1, file).toBe(1)
      expect(html).toContain('href="https://kokokikaku.com/"')
      expect(html).toContain('/brand/koko-mascot.webp')
      expect(html).toContain('/brand/koko-wordmark.webp')
      expect(html).toContain('alt="ここ企画"')
      expect(html).toContain('studio@kokokikaku.com')
      expect(html).toContain(BRAND_CSS)
    }
  })
  it('app and static pages share the same first-party stylesheet and image assets', () => {
    const app = readFileSync('src/App.tsx', 'utf8')
    expect(readFileSync('index.html', 'utf8')).toContain(BRAND_CSS)
    expect(app).toContain('className="koko-brand" href="https://kokokikaku.com/"')
    for (const asset of ['koko-mascot.webp', 'koko-wordmark.webp']) {
      expect(app).toContain('/brand/' + asset)
      expect(readFileSync('public/brand/' + asset).subarray(8, 12).toString()).toBe('WEBP')
    }
    expect(readFileSync('public/brand/koko-brand.css', 'utf8')).toContain(':focus-visible')
  })
})
