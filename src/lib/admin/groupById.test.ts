import { describe, expect, it, vi } from 'vitest'

import { groupById } from './groupById'

const readNames = () => vi.fn(async (ids: number[]) => new Map(ids.filter((id) => id !== 404).map((id) => [id, `document ${id}`])))

describe('groupById', () => {
  it('reads everything asked for together once, without repeats', async () => {
    const readMany = readNames()
    const read = groupById(readMany)

    expect(await Promise.all([read(1), read(2), read(1)])).toEqual(['document 1', 'document 2', 'document 1'])
    expect(readMany).toHaveBeenCalledExactlyOnceWith([1, 2])
  })

  it('reads again when asked later', async () => {
    const readMany = readNames()
    const read = groupById(readMany)

    await read(1)
    await read(1)
    expect(readMany).toHaveBeenCalledTimes(2)
  })

  it('answers undefined for a document that is gone', async () => {
    expect(await groupById(readNames())(404)).toBeUndefined()
  })
})
