/** Saves a few fields of one document through the REST API, as the signed-in editor. Resolves to whether it was saved. */
export async function patchDocument(collection: string, id: number | string, changes: Record<string, unknown>): Promise<boolean> {
  const response = await fetch(`/api/${collection}/${id}?depth=0`, {
    method: 'PATCH',
    credentials: 'include',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(changes),
  })
  return response.ok
}
