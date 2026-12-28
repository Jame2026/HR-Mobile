/**
 * @format
 */

import React from 'react';
import { Image, Text } from 'react-native';
import ReactTestRenderer from 'react-test-renderer';
import App from '../App';

jest.mock('react-native-safe-area-context', () => {
  const actual = jest.requireActual('react-native-safe-area-context');
  return {
    ...actual,
    SafeAreaProvider: ({ children }: { children: React.ReactNode }) => children,
    useSafeAreaInsets: () => ({ top: 0, right: 0, bottom: 0, left: 0 }),
  };
});

beforeEach(() => {
  jest.useFakeTimers();
});

afterEach(() => {
  jest.useRealTimers();
});

test('renders Samaki home screen and switches to Profile tab', async () => {
  let renderer: ReactTestRenderer.ReactTestRenderer;
  await ReactTestRenderer.act(() => {
    renderer = ReactTestRenderer.create(<App />);
  });

  const textValues = () =>
    renderer!.root.findAllByType(Text).map(node => node.props.children);

  expect(textValues()).toContain('Samaki');
  expect(textValues()).toContain('Quick access');
  expect(textValues()).toContain('Recent Activity');
  expect(textValues()).toContain('No activity recorded yet');
  expect(textValues()).toContain('Check In');

  const imageNodes = renderer!.root.findAllByType(Image);
  expect(
    imageNodes.some(node => node.props.accessibilityLabel === 'Samaki logo'),
  ).toBe(true);

  const profileTab = renderer!.root
    .findAllByProps({ accessibilityLabel: 'Profile' })
    .find(node => typeof node.props.onPress === 'function');
  expect(profileTab).toBeDefined();

  await ReactTestRenderer.act(() => {
    profileTab!.props.onPress();
  });

  expect(textValues()).toContain('Sign in');
});
