import { router } from 'expo-router'

/** Out of the Live, back to Modifica (RF-29). */
export const leaveLive = (): void => {
  router.dismissTo('/')
}
