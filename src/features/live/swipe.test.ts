import { renderHook } from '@testing-library/react-native'
import {
  type GestureResponderEvent,
  PanResponder,
  type PanResponderGestureState,
} from 'react-native'

import { swipeDirection, useSwipe } from './swipe'

describe('swipeDirection', () => {
  it.each([
    ['a long move to the left', { dx: -120, dy: 10, vx: -0.1 }, 'left'],
    ['a long move to the right', { dx: 90, dy: -20, vx: 0.2 }, 'right'],
    ['a short quick flick', { dx: -40, dy: 0, vx: -0.9 }, 'left'],
  ])('takes %s as a swipe', (_name, move, direction) => {
    expect(swipeDirection(move)).toBe(direction)
  })

  it.each([
    ['a tap', { dx: 2, dy: 1, vx: 0 }],
    ['a short slow drag', { dx: 40, dy: 0, vx: 0.1 }],
    ['a vertical scroll', { dx: 70, dy: 200, vx: 0.3 }],
    ['a diagonal', { dx: -100, dy: 80, vx: -1 }],
  ])('ignores %s', (_name, move) => {
    expect(swipeDirection(move)).toBeNull()
  })
})

describe('useSwipe', () => {
  const setUp = async () => {
    const create = jest.spyOn(PanResponder, 'create')
    const onLeft = jest.fn()
    const onRight = jest.fn()
    await renderHook(() => useSwipe(onLeft, onRight))
    const config = create.mock.calls[0]?.[0] ?? {}
    const move = (dx: number, dy = 0, vx = 0) =>
      ({ dx, dy, vx }) as PanResponderGestureState
    const event = {} as GestureResponderEvent
    return { config, move, event, onLeft, onRight }
  }

  it('claims a sideways move from the buttons, not a vertical one', async () => {
    const { config, move, event } = await setUp()

    expect(config.onMoveShouldSetPanResponderCapture?.(event, move(20))).toBe(true)
    expect(config.onMoveShouldSetPanResponderCapture?.(event, move(5))).toBe(false)
    expect(config.onMoveShouldSetPanResponderCapture?.(event, move(20, 60))).toBe(false)
  })

  it('calls the side of the swipe, and nothing for a hesitant drag', async () => {
    const { config, move, event, onLeft, onRight } = await setUp()

    config.onPanResponderRelease?.(event, move(-100))
    config.onPanResponderRelease?.(event, move(100))
    config.onPanResponderRelease?.(event, move(20))

    expect(onLeft).toHaveBeenCalledTimes(1)
    expect(onRight).toHaveBeenCalledTimes(1)
  })
})
