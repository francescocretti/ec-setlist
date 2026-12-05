import { DateTimePickerAndroid } from '@react-native-community/datetimepicker'

/** Asks for a calendar day; null when the dialog is dismissed. */
export type PickDate = (initial: Date) => Promise<Date | null>

/** The Android date dialog. */
export const pickDate: PickDate = (initial) =>
  new Promise((resolve) => {
    DateTimePickerAndroid.open({
      value: initial,
      mode: 'date',
      positiveButton: { label: 'OK' },
      negativeButton: { label: 'Annulla' },
      onChange: (event, date) => {
        resolve(event.type === 'set' && date !== undefined ? date : null)
      },
    })
  })
