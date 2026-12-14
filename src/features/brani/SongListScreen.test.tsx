import { act, fireEvent, render, screen } from '@testing-library/react-native'
import { Alert, type AlertButton } from 'react-native'

import { EMPTY_SONG } from './song'
import { createMemorySongRepository } from './test/memorySongRepository'
import type { SongRepository } from './songRepository'
import { SongListScreen } from './SongListScreen'

const renderList = async (
  repository: SongRepository,
  countSetlists: (songId: number) => Promise<number> = () => Promise.resolve(0),
) => {
  const onOpen = jest.fn()
  const onCreate = jest.fn()
  await render(
    <SongListScreen
      countSetlists={countSetlists}
      onCreate={onCreate}
      onOpen={onOpen}
      reloadKey={0}
      repository={repository}
    />,
  )
  return { onOpen, onCreate }
}

describe('SongListScreen', () => {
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

  describe('deleting with a swipe (RF-08)', () => {
    const answer = (choice: AlertButton['style']) =>
      jest.spyOn(Alert, 'alert').mockImplementation((_title, _message, buttons) => {
        buttons?.find((button) => button.style === choice)?.onPress?.()
      })

    afterEach(() => {
      jest.restoreAllMocks()
    })

    it('asks first, saying how many setlists lose the song, then deletes it', async () => {
      const alert = answer('destructive')
      const repository = createMemorySongRepository([
        { ...EMPTY_SONG, title: 'Lampi' },
        { ...EMPTY_SONG, title: 'Zorro' },
      ])
      await renderList(repository, () => Promise.resolve(2))

      await fireEvent.press(await screen.findByRole('button', { name: 'Elimina Lampi' }))
      await act(async () => {
        await Promise.resolve()
      })

      expect(alert).toHaveBeenCalledWith(
        'Eliminare il brano?',
        '"Lampi" sarà tolto dall\'archivio. È in 2 scalette: sarà tolto anche da lì.',
        expect.anything(),
      )
      expect(repository.songs().map((song) => song.title)).toEqual(['Zorro'])
      expect(await screen.findByText('Zorro')).toBeOnTheScreen()
      expect(screen.queryByText('Lampi')).toBeNull()
    })

    it('keeps the song when the deletion is cancelled', async () => {
      answer('cancel')
      const repository = createMemorySongRepository([{ ...EMPTY_SONG, title: 'Lampi' }])
      await renderList(repository)

      await fireEvent.press(await screen.findByRole('button', { name: 'Elimina Lampi' }))
      await act(async () => {
        await Promise.resolve()
      })

      expect(repository.songs()).toHaveLength(1)
    })

    it('offers the same to TalkBack as an action of the row', async () => {
      const alert = answer('cancel')
      await renderList(createMemorySongRepository([{ ...EMPTY_SONG, title: 'Lampi' }]))
      const row = await screen.findByRole('button', { name: /^Lampi,/ })

      expect(row.props.accessibilityActions).toEqual([{ name: 'delete', label: 'Elimina' }])
      await fireEvent(row, 'accessibilityAction', { nativeEvent: { actionName: 'delete' } })
      await act(async () => {
        await Promise.resolve()
      })

      expect(alert).toHaveBeenCalledWith('Eliminare il brano?', expect.any(String), expect.anything())
    })
  })
})
