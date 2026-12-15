import { useEffect, useRef, useState } from 'react'
import { UPDATES } from '../lib/updates'
import { claimReleaseNotice } from '../lib/releaseNotice'
import { Button, PageHead } from './ui'

/** 閉じた後も、既存の更新履歴の入口を残す。 */
export function LatestUpdate({ showNotice }: { showNotice: boolean }) {
  const notice = UPDATES.find(update => 'notice' in update && update.notice)
  const [visible, setVisible] = useState(false)
  const attempted = useRef(false)
  const updateLink = useRef<HTMLAnchorElement>(null)
  useEffect(() => {
    if (!notice || !showNotice || attempted.current) return
    attempted.current = true
    setVisible(claimReleaseNotice(notice.id))
  }, [notice, showNotice])
  const closeNotice = () => {
    setVisible(false)
    updateLink.current?.focus()
  }

  return (
    <div className="no-print mb-4">
      {notice && showNotice && visible && (
        <aside aria-labelledby="latest-update-title" className="rounded-[20px] border border-brand-200 bg-white px-4 py-4 sm:px-6">
          <div className="flex flex-wrap items-start justify-between gap-x-4 gap-y-1">
            <div className="min-w-0 flex-1">
              <div className="mb-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs">
                <span className="font-bold text-brand-700">最新のお知らせ</span>
                <time dateTime={notice.date} className="tabular text-slate-600">{notice.date.replaceAll('-', '.')}</time>
              </div>
              <h2 id="latest-update-title" className="text-base leading-relaxed font-bold text-ink">{notice.title}</h2>
            </div>
            <button type="button" onClick={closeNotice} aria-label="この更新のお知らせを閉じる" className="inline-flex min-h-11 shrink-0 items-center rounded-lg px-2 text-sm font-bold text-brand-700 hover:bg-brand-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-500">
              閉じる
            </button>
          </div>
          <p className="mt-1 text-sm leading-relaxed text-slate-600">{notice.summary}</p>
        </aside>
      )}
      <a ref={updateLink} id="updates-link" href="#updates" className="inline-flex min-h-11 items-center gap-2 rounded-lg text-sm font-bold text-brand-700 underline underline-offset-4 hover:text-brand-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-500">
        更新情報を見る <span aria-hidden>→</span>
      </a>
    </div>
  )
}

export function UpdatesView({ onBack }: { onBack: () => void }) {
  const title = useRef<HTMLDivElement>(null)
  useEffect(() => { title.current?.focus() }, [])
  return (
    <div className="no-print space-y-5">
      <div ref={title} tabIndex={-1} className="rounded-lg focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-brand-500">
        <PageHead label="有休ポンからのお知らせ">更新<small>情報</small></PageHead>
      </div>
      <p className="text-sm text-slate-600">公開済みの変更や、使う前に知っていただきたいお知らせをまとめています。</p>
      <ol className="overflow-hidden rounded-[20px] border border-line bg-white px-4 sm:px-6">
        {UPDATES.map((update) => (
          <li key={update.id} className="border-b border-line py-5 last:border-b-0 sm:py-6">
            <article aria-labelledby={`update-${update.id}`}>
              <div className="mb-2 flex flex-wrap items-center gap-3 text-xs">
                <time dateTime={update.date} className="tabular text-slate-600">{update.date.replaceAll('-', '.')}</time>
                <span className="rounded-full bg-brand-50 px-2.5 py-1 font-bold text-brand-700">{update.kind}</span>
              </div>
              <h2 id={`update-${update.id}`} className="text-lg leading-relaxed font-bold text-ink">{update.title}</h2>
              <p className="mt-2 max-w-3xl text-sm leading-relaxed text-slate-600">{update.summary}</p>
              {'link' in update && (
                <a href={update.link.href} className="mt-2 inline-flex min-h-11 items-center rounded-lg text-sm font-bold text-brand-700 underline underline-offset-4 hover:text-brand-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-500">{update.link.label}</a>
              )}
            </article>
          </li>
        ))}
      </ol>
      <Button onClick={onBack}>アプリのホームへ戻る</Button>
    </div>
  )
}
