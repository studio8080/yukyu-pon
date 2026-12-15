import { describe, expect, it } from 'vitest'
import { parseDateList } from './importer'

describe('leave entry dates around the new year', () => {
  it.each(['2026/12/31, 1/4', '12/31、1/4', '1/4\n12/31', '令和8年12月31日、１月４日', '2027/5/10, 5/12'])(
    'requires an explicit year before any date can be saved: %s',
    (input) => {
      expect(parseDateList(input, 2026)).toEqual({ dates: [], bad: [], guessed: false, needsYear: true })
    },
  )

  it('accepts fully specified dates across the new year', () => {
    expect(parseDateList('2026/12/31, 2027/1/4', 2026)).toEqual({
      dates: ['2026-12-31', '2027-01-04'], bad: [], guessed: false, needsYear: false,
    })
  })

  it('still fills ordinary month/day inputs using the selected year', () => {
    expect(parseDateList('2026/5/10・5/11', 2026)).toEqual({
      dates: ['2026-05-10', '2026-05-11'], bad: [], guessed: true, needsYear: false,
    })
  })

  it('keeps invalid dates distinct from a year ambiguity', () => {
    expect(parseDateList('12/99, 1/4', 2026)).toEqual({
      dates: ['2026-01-04'], bad: ['12/99'], guessed: true, needsYear: false,
    })
  })
})
