/* global jest, require -- Jest setup file, run by Jest in CommonJS */
// Native gesture and animation code has no native side in Jest.
require('react-native-gesture-handler/jestSetup')

// The draggable list runs on Reanimated worklets, which do not load in Jest:
// a plain FlatList stands in. Dragging is checked by hand on a device; the
// same moves are tested through the accessible actions.
jest.mock('react-native-reorderable-list', () => {
  const { createElement } = require('react')
  const { FlatList } = require('react-native')
  const PlainList = (props) => {
    const listProps = { ...props }
    delete listProps.onReorder
    return createElement(FlatList, listProps)
  }
  return {
    __esModule: true,
    default: PlainList,
    useReorderableDrag: () => () => undefined,
  }
})

// The swipeable row runs on Reanimated worklets too: here its actions are
// always shown next to the row. Swiping is checked by hand on a device.
jest.mock('react-native-gesture-handler/ReanimatedSwipeable', () => {
  const { createElement } = require('react')
  const { View } = require('react-native')
  const shared = { value: 0 }
  const methods = {
    close: () => undefined,
    openLeft: () => undefined,
    openRight: () => undefined,
    reset: () => undefined,
  }
  const Swipeable = ({ children, renderLeftActions, renderRightActions }) => createElement(
    View,
    null,
    renderLeftActions?.(shared, shared, methods),
    children,
    renderRightActions?.(shared, shared, methods),
  )
  return { __esModule: true, default: Swipeable }
})
