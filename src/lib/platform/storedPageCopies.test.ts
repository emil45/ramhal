import { describe, expect, it } from 'vitest'

import { groupByBuild, selectOldCopies } from './storedPageCopies'

const stored = (buildId: string, page: string, hour: number) => ({
  key: `incremental-cache/${buildId}/${page}.cache`,
  storedAt: new Date(Date.UTC(2026, 11, 31, hour)),
})

const idsOf = (copies: { buildId: string }[]) => copies.map(({ buildId }) => buildId)

describe('groupByBuild', () => {
  it('lists the newest version first, by its first page rather than its last', () => {
    const copies = groupByBuild([stored('old', 'a', 1), stored('old', 'late', 9), stored('new', 'a', 5)])

    expect(idsOf(copies)).toEqual(['new', 'old'])
    expect(copies[1].keys).toHaveLength(2)
  })

  it('leaves out anything that is not a stored page', () => {
    expect(groupByBuild([{ key: 'something-else.txt', storedAt: new Date() }])).toEqual([])
  })
})

describe('selectOldCopies', () => {
  const copies = groupByBuild([stored('first', 'a', 1), stored('second', 'a', 2), stored('third', 'a', 3), stored('fourth', 'a', 4)])

  it('keeps the live version and the one before it', () => {
    expect(idsOf(selectOldCopies(copies, 'fourth'))).toEqual(['second', 'first'])
  })

  it('never selects the live version, even after a rollback to an old one', () => {
    expect(idsOf(selectOldCopies(copies, 'first'))).toEqual(['third', 'second'])
  })

  it('selects nothing when there are only two', () => {
    expect(selectOldCopies(copies.slice(0, 2), 'fourth')).toEqual([])
  })

  it('refuses when the live version is not in the list', () => {
    expect(() => selectOldCopies(copies, 'unknown')).toThrow('unknown')
  })
})
