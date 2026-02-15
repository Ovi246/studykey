# React Native Expo Rules

## Expo SDK 53 + Router v5
- Use `expo-router` file-based routing. Screens go in `app/` directory.
- Use `Stack` for screen navigation, `Tabs` for tab navigation.
- Use `useLocalSearchParams` for route params, never `route.params`.
- Use `router.push()` / `router.back()` from `expo-router`, never `navigation.navigate()`.
- Typed routes are enabled (`experiments.typedRoutes: true`).

## Styling: NativeWind 4.1
- Use Tailwind className strings for styling. Import `global.css` in layout.
- For dynamic/computed styles, use `style` prop with inline objects or StyleSheet.
- Never mix `className` and `style` for the same CSS property on one element.
- Use `Animated.View`/`Animated.Text` from reanimated when combining animations with NativeWind.
- Responsive: Use `Dimensions.get('window')` for screen-relative calculations.

## Animations: react-native-reanimated 3.17
- Use `useSharedValue`, `useAnimatedStyle`, `withTiming`, `withSpring` for animations.
- Use `interpolateColor` for smooth color transitions.
- Import reanimated in root layout: `import 'react-native-reanimated'`.
- Always use `Easing` from reanimated, not from `react-native`.

## Gestures: react-native-gesture-handler
- `GestureHandlerRootView` wraps root layout (already configured).
- Use `Gesture.Pan()`, `Gesture.Tap()` for touch interactions.
- Use `GestureDetector` wrapper component, not old gesture handler APIs.

## Audio: expo-av + expo-speech
- Always `unloadAsync()` sounds before creating new ones and on unmount.
- Use `setOnPlaybackStatusUpdate` for completion callbacks.
- TTS fallback: `Speech.speak()` with `onDone`/`onError` callbacks.
- Call `Speech.stop()` on cleanup/navigation.
- Set audio mode with `Audio.setAudioModeAsync()` if needed.

## AsyncStorage Patterns
- Keys are prefixed by feature: `toddler_progress_`, `studykey_progress_`, `tracing_`.
- Always wrap in try/catch. Never crash on storage failures.
- Use `multiRemove` for batch deletions.

## Performance
- Use `useRef` for values accessed in async callbacks alongside `useState`.
- Avoid re-renders: use `React.useCallback` for event handlers passed to children.
- Image loading: use `expo-image` (Image component) with caching.
- Keep component files focused - extract complex logic into hooks/utils.

## Platform Handling
- Use `Platform.OS` checks for platform-specific behavior.
- Android: Handle `BackHandler` for hardware back button.
- Use `Platform.select()` for platform-specific styles.

## Error Handling
- Wrap screens in ErrorBoundary.
- Use RemoteLogger for production error reporting.
- Never let unhandled errors crash the app - always catch in async operations.
