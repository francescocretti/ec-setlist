import { fireEvent, render, screen } from '@testing-library/react-native'

import { EMPTY_SONG } from './song'
import { createMemorySongRepository } from './test/memorySongRepository'
import type { SongRepository } from './songRepository'
import { SongListScreen } from './SongListScreen'

const renderList = async (repository: SongRepository) => {
  const onOpen = jest.fn()
  const onCreate = jest.fn()
  const onSettings = jest.fn()
  await render(
    <SongListScreen
      onCreate={onCreate}
      onOpen={onOpen}
      onSettings={onSettings}
      reloadKey={0}
      repository={repository}
    />,
  )
  return { onOpen, onCreate, onSettings }
}

describe('SongListScreen', () => {
  it('opens the settings from the gear', async () => {
    const { onSettings } = await renderList(createMemorySongRepository())

    await fireEvent.press(screen.getByRole('button', { name: 'Impostazioni' }))

    expect(onSettings).toHaveBeenCalled()
  })

  it('invites to add the first song when the archive is empty', async () => {
    await renderList(createMemorySongRepository())

    expect(await screen.findByText(/Nessun brano\. Tocca "\+ Brano"/)).toBeOnTheScreen()
  })

  it('lists the songs alphabetically with BPM, metre and click', async () => {
    await renderList(createMemorySongRepository([
      { ...EMPTY_SONG, title: 'Zorro', bpm: 96, metre: '6/8', clickMode: 'continuo' },
      { ...EMPTY_SONG, title: 'Lampi', bpm: null },
    ]))

    const rows = await screen.findAllByRole('button', { name: /click/ })
    expect(rows.map((row) => row.props.accessibilityLabel as string)).toEqual([
      'Lampi, Senza BPM · 4/4, click Attacco',
      'Zorro, 96 · 6/8, click Continuo',
    ])
  })

  it('finds a song by title, ignoring case and accents', async () => {
    await renderList(createMemorySongRepository([
      { ...EMPTY_SONG, title: 'Perché no' },
      { ...EMPTY_SONG, title: 'Lampi' },
    ]))
    await screen.findByText('Lampi')

    await fireEvent.changeText(screen.getByLabelText('Cerca brano'), 'PERCHE')

    expect(screen.getByText('Perché no')).toBeOnTheScreen()
    expect(screen.queryByText('Lampi')).toBeNull()
  })

  it('says when no title matches', async () => {
    await renderList(createMemorySongRepository([{ ...EMPTY_SONG, title: 'Lampi' }]))
    await screen.findByText('Lampi')

    await fireEvent.changeText(screen.getByLabelText('Cerca brano'), 'zzz')

    expect(screen.getByText('Nessun brano con questo titolo.')).toBeOnTheScreen()
  })

  it('opens a song and starts a new one', async () => {
    const { onOpen, onCreate } = await renderList(
      createMemorySongRepository([{ ...EMPTY_SONG, title: 'Lampi' }]),
    )

    await fireEvent.press(await screen.findByRole('button', { name: /^Lampi/ }))
    await fireEvent.press(screen.getByRole('button', { name: 'Nuovo brano' }))

    expect(onOpen).toHaveBeenCalledWith(1)
    expect(onCreate).toHaveBeenCalled()
  })

  it('tells the user when the archive cannot be read', async () => {
    const repository = createMemorySongRepository()
    repository.list = () => Promise.reject(new Error('disk'))

    await renderList(repository)

    expect(await screen.findByText(/Non riesco a leggere/)).toBeOnTheScreen()
  })
})
