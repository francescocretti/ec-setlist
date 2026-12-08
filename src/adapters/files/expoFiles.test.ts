import { getDocumentAsync } from 'expo-document-picker'
import { shareAsync } from 'expo-sharing'

import { createExpoFiles } from './expoFiles'

const written: Record<string, string> = {}
const deleted: string[] = []

jest.mock('expo-file-system', () => ({
  Paths: { cache: 'file:///cache' },
  File: class {
    uri: string
    constructor(...parts: string[]) {
      this.uri = parts.join('/')
    }

    get exists() {
      return this.uri in written
    }

    delete() {
      deleted.push(this.uri)
    }

    create() {
      written[this.uri] = ''
    }

    write(text: string) {
      written[this.uri] = text
    }

    text() {
      return Promise.resolve(`text of ${this.uri}`)
    }
  },
}))
jest.mock('expo-sharing', () => ({ shareAsync: jest.fn(() => Promise.resolve()) }))
jest.mock('expo-document-picker', () => ({ getDocumentAsync: jest.fn() }))

const pickResult = jest.mocked(getDocumentAsync)

describe('expoFiles', () => {
  it('writes the file in the cache and opens the share menu', async () => {
    await createExpoFiles().share('a.json', '{}')
    await createExpoFiles().share('a.json', '{"b":1}')

    expect(written['file:///cache/a.json']).toBe('{"b":1}')
    expect(deleted).toEqual(['file:///cache/a.json'])
    expect(shareAsync).toHaveBeenCalledWith('file:///cache/a.json', {
      mimeType: 'application/json',
      dialogTitle: 'Condividi con…',
    })
  })

  it('hands over the picked file, read only when asked', async () => {
    pickResult.mockResolvedValue({
      canceled: false,
      assets: [{ uri: 'file:///picked.json', name: 'picked.json', size: 12 }],
    } as Awaited<ReturnType<typeof getDocumentAsync>>)

    const picked = await createExpoFiles().pick()

    expect(picked?.size).toBe(12)
    expect(await picked?.read()).toBe('text of file:///picked.json')
  })

  it('gives null when the picker is cancelled, and no size when unknown', async () => {
    pickResult.mockResolvedValueOnce({ canceled: true, assets: null })
    expect(await createExpoFiles().pick()).toBeNull()

    pickResult.mockResolvedValueOnce({
      canceled: false,
      assets: [{ uri: 'file:///x', name: 'x' }],
    } as Awaited<ReturnType<typeof getDocumentAsync>>)
    expect((await createExpoFiles().pick())?.size).toBeNull()
  })
})
