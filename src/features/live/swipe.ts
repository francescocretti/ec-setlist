import { useMemo, useRef } from 'react'
import { PanResponder, type PanResponderInstance } from 'react-native'

import {
  SWIPE_CLAIM_DISTANCE,
  SWIPE_DIRECTION_RATIO,
  SWIPE_FLICK_DISTANCE,
  SWIPE_MIN_DISTANCE,
  SWIPE_MIN_VELOCITY,
} from './live.constants'

type Move = { dx: number, dy: number, vx: number }

const sideways = ({ dx, dy }: Move): boolean => Math.abs(dx) > SWIPE_DIRECTION_RATIO * Math.abs(dy)

/**
 * RF-25: a decided sideways move, long or quick, is a swipe; a tap, a
 * vertical scroll or a hesitant drag is not.
 */
export const swipeDirection = (move: Move): 'left' | 'right' | null => {
  const far = Math.abs(move.dx) >= SWIPE_MIN_DISTANCE
  const flick = Math.abs(move.dx) >= SWIPE_FLICK_DISTANCE && Math.abs(move.vx) >= SWIPE_MIN_VELOCITY
  if (!sideways(move) || !(far || flick)) {
    return null
  }
  return move.dx < 0 ? 'left' : 'right'
}

/** Swipe handlers for a view; buttons and scrolling inside it keep working. */
export const useSwipe = (onLeft: () => void, onRight: () => void): PanResponderInstance => {
  // The responder is made once; the latest callbacks are read at the end.
  const callbacks = useRef({ onLeft, onRight })
  callbacks.current = { onLeft, onRight }
  return useMemo(() => PanResponder.create({
    onMoveShouldSetPanResponderCapture: (_event, move) =>
      Math.abs(move.dx) > SWIPE_CLAIM_DISTANCE && sideways(move),
    onPanResponderRelease: (_event, move) => {
      const direction = swipeDirection(move)
      if (direction === 'left') {
        callbacks.current.onLeft()
      } else if (direction === 'right') {
        callbacks.current.onRight()
      }
    },
  }), [])
}
