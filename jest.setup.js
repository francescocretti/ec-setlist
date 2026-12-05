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
