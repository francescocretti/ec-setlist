import { fireEvent, render, screen } from '@testing-library/react-native'

import { DataRows } from './DataRows'

describe('DataRows', () => {
  it('exports and opens the import', async () => {
    const onExport = jest.fn(() => Promise.resolve())
    const onImport = jest.fn()
    await render(<DataRows onExport={onExport} onImport={onImport} />)

    await fireEvent.press(screen.getByRole('button', { name: 'Esporta tutto' }))
    await fireEvent.press(screen.getByRole('button', { name: 'Importa da file' }))

    expect(onExport).toHaveBeenCalled()
    expect(onImport).toHaveBeenCalled()
  })

  it('says so when the export fails', async () => {
    await render(
      <DataRows onExport={() => Promise.reject(new Error('no app'))} onImport={jest.fn()} />,
    )

    await fireEvent.press(screen.getByRole('button', { name: 'Esporta tutto' }))

    expect(await screen.findByText('Non riesco a esportare i dati. Riprova.')).toBeOnTheScreen()
  })
})
