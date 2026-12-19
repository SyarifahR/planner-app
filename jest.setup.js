jest.mock('@react-native-async-storage/async-storage', () =>
  require('@react-native-async-storage/async-storage/jest/async-storage-mock'),
);

jest.mock('react-native-reanimated', () => {
  const { ScrollView, Text, View } = require('react-native');
  const identity = (value) => value;
  const animated = {
    View,
    Text,
    ScrollView,
    createAnimatedComponent: identity,
  };
  return {
    __esModule: true,
    default: animated,
    ...animated,
    Extrapolation: { CLAMP: 'clamp', EXTEND: 'extend', IDENTITY: 'identity' },
    interpolate: (value, input, output) => {
      if (value <= input[0]) return output[0];
      if (value >= input[input.length - 1]) return output[output.length - 1];
      const progress = (value - input[0]) / (input[input.length - 1] - input[0]);
      return output[0] + progress * (output[output.length - 1] - output[0]);
    },
    useSharedValue: (initial) => {
      const shared = { value: initial };
      shared.get = () => shared.value;
      shared.set = (next) => {
        shared.value = next;
      };
      return shared;
    },
    useReducedMotion: () => true,
    withRepeat: identity,
    Easing: { inOut: identity, quad: identity },
    FadeInDown: { duration: () => undefined },
    FadeOutDown: { duration: () => undefined },
    useAnimatedStyle: (factory) => factory(),
    useAnimatedScrollHandler: () => () => {},
    withTiming: identity,
    withDelay: (_delay, animation) => animation,
    withSequence: (...animations) => animations[animations.length - 1],
  };
});

jest.mock('expo-constants', () => ({
  __esModule: true,
  default: { expoConfig: { name: 'Planner' }, manifest: null, executionEnvironment: 'standalone' },
}));

jest.mock('expo-linear-gradient', () => {
  const { View } = require('react-native');
  return { LinearGradient: View };
});

jest.mock('@expo/vector-icons', () => {
  const { Text } = require('react-native');
  const MaterialIcons = ({ name }) => require('react').createElement(Text, null, name);
  return { MaterialIcons };
});

jest.mock('@react-native-community/datetimepicker', () => {
  const { View } = require('react-native');
  return {
    __esModule: true,
    default: View,
    DateTimePickerAndroid: { open: jest.fn(), dismiss: jest.fn() },
  };
});

jest.mock('expo-notifications', () => ({
  AndroidImportance: { HIGH: 4 },
  IosAuthorizationStatus: { PROVISIONAL: 3 },
  SchedulableTriggerInputTypes: { DATE: 'date', TIME_INTERVAL: 'timeInterval' },
  setNotificationHandler: jest.fn(),
  setNotificationChannelAsync: jest.fn(() => Promise.resolve(null)),
  getPermissionsAsync: jest.fn(() =>
    Promise.resolve({ granted: false, canAskAgain: true, status: 'undetermined' }),
  ),
  requestPermissionsAsync: jest.fn(() =>
    Promise.resolve({ granted: true, canAskAgain: true, status: 'granted' }),
  ),
  getExactAlarmPermissionsAsync: jest.fn(() => Promise.resolve({ granted: true })),
  requestExactAlarmPermissionsAsync: jest.fn(() => Promise.resolve({ granted: true })),
  getAllScheduledNotificationsAsync: jest.fn(() => Promise.resolve([])),
  scheduleNotificationAsync: jest.fn((request) => Promise.resolve(request.identifier)),
  cancelScheduledNotificationAsync: jest.fn(() => Promise.resolve()),
  addNotificationResponseReceivedListener: jest.fn(() => ({ remove: jest.fn() })),
  getLastNotificationResponseAsync: jest.fn(() => Promise.resolve(null)),
  clearLastNotificationResponseAsync: jest.fn(() => Promise.resolve()),
}));

global.fetch = jest.fn(() => Promise.reject(new TypeError('Network request failed')));

jest.mock('expo-image-picker', () => ({
  requestCameraPermissionsAsync: jest.fn(() => Promise.resolve({ granted: true })),
  launchCameraAsync: jest.fn(() => Promise.resolve({ canceled: true, assets: null })),
  launchImageLibraryAsync: jest.fn(() => Promise.resolve({ canceled: true, assets: null })),
}));

jest.mock('expo-image-manipulator', () => ({
  SaveFormat: { JPEG: 'jpeg', PNG: 'png' },
  ImageManipulator: {
    manipulate: jest.fn(() => ({
      resize: jest.fn(),
      renderAsync: jest.fn(() =>
        Promise.resolve({
          saveAsync: jest.fn(() =>
            Promise.resolve({ uri: 'file:///receipt.jpg', base64: 'abc', width: 10, height: 10 }),
          ),
        }),
      ),
    })),
  },
}));

jest.mock('expo-file-system', () => {
  class MockFile {
    constructor(...parts) {
      this.uri = parts.map((part) => (typeof part === 'string' ? part : part.uri)).join('/');
      this.exists = true;
    }
    copy() {
      return Promise.resolve();
    }
    delete() {}
  }
  class MockDirectory extends MockFile {
    create() {}
  }
  return {
    File: MockFile,
    Directory: MockDirectory,
    Paths: { document: { uri: 'file:///documents' } },
  };
});

jest.mock('react-native-webview', () => {
  const { View } = require('react-native');
  return { WebView: View, default: View };
});

jest.mock('expo-image', () => {
  const { Image } = require('react-native');
  return { Image };
});

jest.mock('expo-blur', () => {
  const { View } = require('react-native');
  return { BlurView: View };
});

jest.mock('react-native-worklets', () => ({
  scheduleOnRN: (fn, ...args) => fn(...args),
}));

jest.mock('react-native-gesture-handler', () => {
  const { View } = require('react-native');
  return {
    GestureHandlerRootView: View,
    GestureDetector: ({ children }) => children,
    usePanGesture: () => ({}),
  };
});

jest.mock('react-native-gesture-handler/ReanimatedSwipeable', () => {
  const React = require('react');
  const { View } = require('react-native');
  const methods = { close: () => {}, openLeft: () => {}, openRight: () => {}, reset: () => {} };
  const Swipeable = React.forwardRef(function Swipeable({ children, renderRightActions }, ref) {
    React.useImperativeHandle(ref, () => methods);
    return React.createElement(
      View,
      null,
      children,
      renderRightActions ? renderRightActions({ value: 0 }, { value: 0 }, methods) : null,
    );
  });
  return { __esModule: true, default: Swipeable };
});
