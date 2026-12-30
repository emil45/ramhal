/**
 * Turns one read of many documents into a function that reads one, so that every row of a list can ask for
 * its own picture while the server is asked once. All ids asked for in the same turn share a read; nothing
 * is remembered afterwards, so a later ask sees an editor's change.
 */
export function groupById<Document>(readMany: (ids: number[]) => Promise<Map<number, Document>>): (id: number) => Promise<Document | undefined> {
  let waiting: { ids: Set<number>; answer: Promise<Map<number, Document>> } | null = null

  return async (id) => {
    if (waiting) {
      waiting.ids.add(id)
    } else {
      const ids = new Set([id])
      const answer = Promise.resolve().then(() => {
        waiting = null
        return readMany([...ids])
      })
      waiting = { ids, answer }
    }
    return (await waiting.answer).get(id)
  }
}
