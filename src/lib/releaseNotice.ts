/** 通知だけに使うブラウザ内の記録。従業員の保存やバックアップには含まない。 */
const PREFIX = 'yukyu-pon:release-notice:'
type NoticeStorage = Pick<Storage, 'getItem' | 'setItem'>

export const releaseNoticeKey = (id: string) => PREFIX + id

/** 初回表示を安全に確定できたときのみ表示する。保存できないときは履歴リンクだけを残す。 */
export function claimReleaseNotice(id: string, storage: () => NoticeStorage = () => localStorage): boolean {
  try {
    const browser = storage()
    const key = releaseNoticeKey(id)
    if (browser.getItem(key) === '1') return false
    browser.setItem(key, '1')
    return browser.getItem(key) === '1'
  } catch {
    return false
  }
}
