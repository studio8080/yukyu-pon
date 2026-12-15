import { describe, expect, it } from 'vitest'
import { UPDATES } from './updates'
import { claimReleaseNotice, releaseNoticeKey } from './releaseNotice'

describe('public release notice', () => {
  it('uses unique stable IDs and valid dated records; only an explicit flag opts in', () => {
    const ids = UPDATES.map(update => update.id)
    expect(new Set(ids).size).toBe(ids.length)
    for (const update of UPDATES) {
      expect(update.id).toMatch(/^\d{4}-\d{2}-\d{2}-[a-z0-9-]+$/)
      expect(update.id.startsWith(update.date + '-')).toBe(true)
    }
    expect(UPDATES.some(update => 'notice' in update && update.notice)).toBe(true)
  })

  it('claims a release once, without hiding a new release or other browser', () => {
    const saved = new Map<string, string>()
    const storage = () => ({ getItem: (key: string) => saved.get(key) ?? null, setItem: (key: string, value: string) => { saved.set(key, value) } })
    expect(claimReleaseNotice('first', storage)).toBe(true)
    expect([...saved]).toEqual([[releaseNoticeKey('first'), '1']])
    expect(claimReleaseNotice('first', storage)).toBe(false)
    expect(claimReleaseNotice('later', storage)).toBe(true)
    const other = () => ({ ...storage(), getItem: (key: string) => otherSaved.get(key) ?? null, setItem: (key: string, v: string) => { otherSaved.set(key, v) } })
    const otherSaved = new Map<string, string>()
    expect(claimReleaseNotice('first', other)).toBe(true)
    expect(claimReleaseNotice('first', storage)).toBe(false)
  })

  it('keeps only the history link if browser storage is unreadable or unwritable', () => {
    const blocked = () => { throw new Error('storage blocked') }
    expect(claimReleaseNotice('read-blocked', blocked)).toBe(false)
    expect(claimReleaseNotice('write-blocked', () => ({ getItem: () => null, setItem: blocked }))).toBe(false)
    expect(claimReleaseNotice('not-persisted', () => ({ getItem: () => null, setItem: () => {} }))).toBe(false)
  })
})
