import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { GestureHandlerRootView, PanGestureHandler, State } from 'react-native-gesture-handler';
import Animated, {
    Easing,
    runOnJS,
    useAnimatedProps,
    useSharedValue,
    withDelay,
    withRepeat,
    withSequence,
    withTiming,
} from 'react-native-reanimated';
import Svg, {
    Circle,
    G,
    Path,
    Text as SvgText,
} from 'react-native-svg';
import { svgPathProperties } from 'svg-path-properties';

const AnimatedPath = Animated.createAnimatedComponent(Path);
const AnimatedCircle = Animated.createAnimatedComponent(Circle);
const AnimatedView = Animated.View;

// Letter paths - each stroke as separate array element for proper sequential tracing
const LETTER_PATHS: Record<string, { uppercase: string[]; lowercase: string[] }> = {
  A: {
    uppercase: ['M 30 170 L 100 30 L 170 170', 'M 55 120 L 145 120'],
    lowercase: ['M 130 100 C 130 60 80 50 60 80 C 40 110 50 150 80 160 C 110 170 130 150 130 120 L 130 160'],
  },
  B: {
    uppercase: ['M 40 30 L 40 170', 'M 40 30 L 100 30 Q 140 30 140 70 Q 140 100 100 100 L 40 100', 'M 40 100 L 110 100 Q 155 100 155 135 Q 155 170 100 170 L 40 170'],
    lowercase: ['M 50 20 L 50 160', 'M 50 100 Q 50 70 80 70 Q 120 70 120 100 Q 120 130 90 150 Q 60 160 50 140'],
  },
  C: {
    uppercase: ['M 150 60 Q 100 20 60 60 Q 20 100 60 150 Q 100 190 150 150'],
    lowercase: ['M 130 70 Q 90 40 60 70 Q 30 100 60 140 Q 90 170 130 140'],
  },
  D: {
    uppercase: ['M 40 30 L 40 170', 'M 40 30 L 90 30 Q 160 30 160 100 Q 160 170 90 170 L 40 170'],
    lowercase: ['M 140 20 L 140 160', 'M 140 100 Q 140 60 100 60 Q 60 60 60 110 Q 60 160 100 160 Q 140 160 140 120'],
  },
  E: {
    uppercase: ['M 140 30 L 50 30 L 50 170 L 140 170', 'M 50 100 L 120 100'],
    lowercase: ['M 50 100 L 130 100 Q 140 60 100 50 Q 60 50 50 90 Q 40 130 60 160 Q 90 180 130 150'],
  },
  F: {
    uppercase: ['M 140 30 L 50 30 L 50 170', 'M 50 100 L 110 100'],
    lowercase: ['M 90 40 Q 70 20 50 40 L 50 160', 'M 30 80 L 80 80'],
  },
  G: {
    uppercase: ['M 150 60 Q 100 20 50 60 Q 10 100 50 150 Q 100 190 150 150 L 150 110 L 110 110'],
    lowercase: ['M 130 70 Q 90 40 60 70 Q 30 100 60 140 Q 90 170 130 140 L 130 180 Q 130 210 80 210'],
  },
  H: {
    uppercase: ['M 40 30 L 40 170', 'M 40 100 L 150 100', 'M 150 30 L 150 170'],
    lowercase: ['M 40 20 L 40 160', 'M 40 100 Q 40 70 70 70 Q 100 70 100 100 L 100 160'],
  },
  I: {
    uppercase: ['M 60 30 L 130 30', 'M 95 30 L 95 170', 'M 60 170 L 130 170'],
    lowercase: ['M 90 70 L 90 160', 'M 90 40 L 90 45'],
  },
  J: {
    uppercase: ['M 60 30 L 140 30', 'M 100 30 L 100 140 Q 100 170 70 170 Q 40 170 40 140'],
    lowercase: ['M 100 70 L 100 180 Q 100 210 60 210', 'M 100 40 L 100 45'],
  },
  K: {
    uppercase: ['M 40 30 L 40 170', 'M 140 30 L 40 100 L 140 170'],
    lowercase: ['M 40 20 L 40 160', 'M 100 70 L 40 110 L 100 160'],
  },
  L: {
    uppercase: ['M 50 30 L 50 170 L 140 170'],
    lowercase: ['M 90 20 L 90 160'],
  },
  M: {
    uppercase: ['M 30 170 L 30 30 L 95 120 L 160 30 L 160 170'],
    lowercase: ['M 30 70 L 30 160', 'M 30 100 Q 30 70 50 70 Q 70 70 70 100 L 70 160', 'M 70 100 Q 70 70 100 70 Q 130 70 130 100 L 130 160'],
  },
  N: {
    uppercase: ['M 40 170 L 40 30 L 150 170 L 150 30'],
    lowercase: ['M 40 70 L 40 160', 'M 40 100 Q 40 70 70 70 Q 110 70 110 100 L 110 160'],
  },
  O: {
    uppercase: ['M 95 30 Q 30 30 30 100 Q 30 170 95 170 Q 160 170 160 100 Q 160 30 95 30'],
    lowercase: ['M 90 60 Q 40 60 40 110 Q 40 160 90 160 Q 140 160 140 110 Q 140 60 90 60'],
  },
  P: {
    uppercase: ['M 40 170 L 40 30 L 100 30 Q 150 30 150 70 Q 150 110 100 110 L 40 110'],
    lowercase: ['M 40 70 L 40 200', 'M 40 110 Q 40 70 80 70 Q 120 70 120 110 Q 120 150 80 150 Q 40 150 40 110'],
  },
  Q: {
    uppercase: ['M 95 30 Q 30 30 30 100 Q 30 170 95 170 Q 160 170 160 100 Q 160 30 95 30', 'M 120 140 L 160 180'],
    lowercase: ['M 90 60 Q 140 60 140 110 Q 140 160 90 160 Q 40 160 40 110 Q 40 60 90 60', 'M 140 110 L 140 200'],
  },
  R: {
    uppercase: ['M 40 170 L 40 30 L 100 30 Q 150 30 150 70 Q 150 110 100 110 L 40 110', 'M 90 110 L 150 170'],
    lowercase: ['M 50 70 L 50 160', 'M 50 100 Q 50 70 80 70 Q 110 70 110 90'],
  },
  S: {
    uppercase: ['M 140 50 Q 100 20 60 50 Q 20 80 95 100 Q 170 120 130 160 Q 90 190 50 160'],
    lowercase: ['M 120 70 Q 80 50 50 80 Q 30 110 80 120 Q 130 130 110 160 Q 90 180 50 160'],
  },
  T: {
    uppercase: ['M 30 30 L 160 30', 'M 95 30 L 95 170'],
    lowercase: ['M 80 40 L 80 160', 'M 50 70 L 110 70'],
  },
  U: {
    uppercase: ['M 40 30 L 40 130 Q 40 170 95 170 Q 150 170 150 130 L 150 30'],
    lowercase: ['M 40 70 L 40 130 Q 40 160 70 160 Q 100 160 100 130 L 100 70 L 100 160'],
  },
  V: {
    uppercase: ['M 30 30 L 95 170 L 160 30'],
    lowercase: ['M 30 70 L 70 160 L 110 70'],
  },
  W: {
    uppercase: ['M 20 30 L 50 170 L 95 80 L 140 170 L 170 30'],
    lowercase: ['M 20 70 L 40 160 L 70 100 L 100 160 L 120 70'],
  },
  X: {
    uppercase: ['M 40 30 L 150 170', 'M 150 30 L 40 170'],
    lowercase: ['M 40 70 L 110 160', 'M 110 70 L 40 160'],
  },
  Y: {
    uppercase: ['M 30 30 L 95 100', 'M 160 30 L 95 100 L 95 170'],
    lowercase: ['M 30 70 L 70 130', 'M 110 70 L 50 180'],
  },
  Z: {
    uppercase: ['M 40 30 L 150 30 L 40 170 L 150 170'],
    lowercase: ['M 50 70 L 110 70 L 50 160 L 110 160'],
  },
};

interface LetterTracingProps {
  letter: string;
  size?: number;
  strokeColor?: string;
  fillColor?: string;
  cursorColor?: string;
  backgroundColor?: string;
  traceDuration?: number;
  autoPlay?: boolean;
  onComplete?: () => void;
  showGuide?: boolean;
  compact?: boolean;
  showUppercaseOnly?: boolean;
  interactive?: boolean;
  onProgressChange?: (uppercase: number, lowercase: number) => void;
}

// Single stroke tracing component
const StrokeTracer: React.FC<{
  path: string;
  pathLength: number;
  progress: Animated.SharedValue<number>;
  fillColor: string;
  strokeWidth: number;
}> = ({ path, pathLength, progress, fillColor, strokeWidth }) => {
  const animatedProps = useAnimatedProps(() => ({
    strokeDashoffset: pathLength * (1 - progress.value),
  }));

  return (
    <AnimatedPath
      d={path}
      stroke={fillColor}
      strokeWidth={strokeWidth}
      fill="none"
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeDasharray={pathLength}
      animatedProps={animatedProps}
    />
  );
};

// Animated guide path (demo animation)
const AnimatedGuide: React.FC<{
  path: string;
  pathLength: number;
  delay: number;
  duration: number;
}> = ({ path, pathLength, delay, duration }) => {
  const guideProgress = useSharedValue(0);

  useEffect(() => {
    guideProgress.value = withDelay(
      delay,
      withRepeat(
        withSequence(
          withTiming(1, { duration, easing: Easing.inOut(Easing.ease) }),
          withTiming(0, { duration: 0 }),
          withDelay(500, withTiming(0, { duration: 0 }))
        ),
        -1,
        false
      )
    );
  }, [delay, duration]);

  const animatedProps = useAnimatedProps(() => ({
    strokeDashoffset: pathLength * (1 - guideProgress.value),
  }));

  return (
    <AnimatedPath
      d={path}
      stroke="#FF9800"
      strokeWidth={4}
      fill="none"
      strokeLinecap="round"
      strokeDasharray={pathLength}
      animatedProps={animatedProps}
    />
  );
};

const LetterTracing: React.FC<LetterTracingProps> = ({
  letter = 'B',
  size = 300,
  strokeColor = '#333333',
  fillColor = '#4CAF50',
  cursorColor = '#FF5722',
  backgroundColor = 'transparent',
  traceDuration = 2000,
  autoPlay = false,
  onComplete,
  showGuide = true,
  compact = false,
  showUppercaseOnly = false,
  interactive = false,
  onProgressChange,
}) => {
  const [currentLetter, setCurrentLetter] = useState<'uppercase' | 'lowercase'>('uppercase');
  const [uppercaseComplete, setUppercaseComplete] = useState(false);
  const [lowercaseComplete, setLowercaseComplete] = useState(false);
  
  // Track actual rendered dimensions
  const [upperLayout, setUpperLayout] = useState({ width: size, height: size * 0.5 });
  const [lowerLayout, setLowerLayout] = useState({ width: size, height: size * 0.5 });
  
  // Track current stroke index for multi-stroke letters
  const [upperStrokeIndex, setUpperStrokeIndex] = useState(0);
  const [lowerStrokeIndex, setLowerStrokeIndex] = useState(0);
  const [hasStartedUpper, setHasStartedUpper] = useState(false);
  const [hasStartedLower, setHasStartedLower] = useState(false);

  const letterUpper = letter.toUpperCase();
  const letterData = LETTER_PATHS[letterUpper] || LETTER_PATHS['A']; // Fallback to A if letter not found
  const uppercaseStrokes = letterData.uppercase;
  const lowercaseStrokes = letterData.lowercase;

  // Get path properties for each stroke
  const getStrokeProps = useCallback((strokes: string[]) => {
    return strokes.map(stroke => {
      try {
        const props = new svgPathProperties(stroke);
        return { path: stroke, props, length: props.getTotalLength() };
      } catch {
        return { path: stroke, props: null, length: 100 };
      }
    });
  }, []);

  const upperStrokesData = useMemo(() => getStrokeProps(uppercaseStrokes), [uppercaseStrokes]);
  const lowerStrokesData = useMemo(() => getStrokeProps(lowercaseStrokes), [lowercaseStrokes]);

  // Progress for current stroke only
  const currentStrokeProgress = useSharedValue(0);
  const lowerCurrentProgress = useSharedValue(0);

  // Completed strokes progress (always 1 for completed)
  const upperCompletedStrokes = useSharedValue<number[]>([]);
  const lowerCompletedStrokes = useSharedValue<number[]>([]);

  // Cursor positions
  const upperCursorX = useSharedValue(40);
  const upperCursorY = useSharedValue(30);
  const lowerCursorX = useSharedValue(50);
  const lowerCursorY = useSharedValue(20);

  const pointerOpacity = useSharedValue(1);

  const viewBoxSize = 200;

  // Initialize cursor at start of first stroke
  useEffect(() => {
    if (upperStrokesData[0]?.props) {
      const start = upperStrokesData[0].props.getPointAtLength(0);
      upperCursorX.value = start.x;
      upperCursorY.value = start.y;
    }
    if (lowerStrokesData[0]?.props) {
      const start = lowerStrokesData[0].props.getPointAtLength(0);
      lowerCursorX.value = start.x;
      lowerCursorY.value = start.y;
    }
    // Reset states
    setUpperStrokeIndex(0);
    setLowerStrokeIndex(0);
    setHasStartedUpper(false);
    setHasStartedLower(false);
    setUppercaseComplete(false);
    setLowercaseComplete(false);
    currentStrokeProgress.value = 0;
    lowerCurrentProgress.value = 0;
  }, [letter]);

  useEffect(() => {
    if (interactive) {
      pointerOpacity.value = withRepeat(
        withSequence(
          withTiming(0.3, { duration: 500 }),
          withTiming(1, { duration: 500 })
        ),
        -1,
        true
      );
    }
  }, [interactive]);

  // Auto-play tracing functionality
  useEffect(() => {
    if (autoPlay && interactive) {
      // Start auto-play after a delay
      const autoPlayTimer = setTimeout(() => {
        // Start with uppercase
        if (!uppercaseComplete && upperStrokesData.length > 0) {
          setHasStartedUpper(true);
          
          // Function to trace each stroke
          const traceStroke = (strokeIndex: number) => {
            if (strokeIndex >= upperStrokesData.length) {
              // All uppercase strokes complete
              setUppercaseComplete(true);
              setCurrentLetter('lowercase');
              
              // Now start lowercase if available
              if (!showUppercaseOnly && lowerStrokesData.length > 0) {
                setHasStartedLower(true);
                
                const traceLowerStroke = (lowerIndex: number) => {
                  if (lowerIndex >= lowerStrokesData.length) {
                    // All lowercase strokes complete
                    setLowercaseComplete(true);
                    if (onProgressChange) {
                      runOnJS(onProgressChange)(1, 1);
                    }
                    if (onComplete) {
                      runOnJS(onComplete)();
                    }
                    return;
                  }
                  
                  setLowerStrokeIndex(lowerIndex);
                  
                  // Animate the current stroke
                  lowerCurrentProgress.value = withTiming(1, { duration: traceDuration }, (finished) => {
                    if (finished && lowerStrokesData[lowerIndex]?.props) {
                      const strokeProps = lowerStrokesData[lowerIndex].props;
                      // Update cursor to follow the path
                      if (strokeProps) {
                        const interval = setInterval(() => {
                          const progress = lowerCurrentProgress.value;
                          if (progress < 1) {
                            const point = strokeProps.getPointAtLength(progress * strokeProps.getTotalLength());
                            lowerCursorX.value = point.x;
                            lowerCursorY.value = point.y;
                          } else {
                            clearInterval(interval);
                          }
                        }, 16); // ~60fps
                        
                        setTimeout(() => {
                          clearInterval(interval);
                          traceLowerStroke(lowerIndex + 1);
                        }, traceDuration + 200);
                      }
                    }
                  });
                };
                
                traceLowerStroke(0);
              }
              return;
            }
            
            setUpperStrokeIndex(strokeIndex);
            
            // Animate the current stroke
            currentStrokeProgress.value = withTiming(1, { duration: traceDuration }, (finished) => {
              if (finished && upperStrokesData[strokeIndex]?.props) {
                const strokeProps = upperStrokesData[strokeIndex].props;
                // Update cursor to follow the path
                if (strokeProps) {
                  const interval = setInterval(() => {
                    const progress = currentStrokeProgress.value;
                    if (progress < 1) {
                      const point = strokeProps.getPointAtLength(progress * strokeProps.getTotalLength());
                      upperCursorX.value = point.x;
                      upperCursorY.value = point.y;
                    } else {
                      clearInterval(interval);
                    }
                  }, 16); // ~60fps
                  
                  setTimeout(() => {
                    clearInterval(interval);
                    traceStroke(strokeIndex + 1);
                  }, traceDuration + 200);
                }
              }
            });
          };
          
          traceStroke(0);
        }
      }, 500); // Delay before starting auto-play
      
      return () => clearTimeout(autoPlayTimer);
    }
  }, [autoPlay, interactive, uppercaseComplete, lowercaseComplete, upperStrokesData, lowerStrokesData, showUppercaseOnly, traceDuration, onComplete, onProgressChange]);

  const upperCursorAnimatedProps = useAnimatedProps(() => ({
    cx: upperCursorX.value,
    cy: upperCursorY.value,
  }));

  const lowerCursorAnimatedProps = useAnimatedProps(() => ({
    cx: lowerCursorX.value,
    cy: lowerCursorY.value,
  }));

  const pointerAnimatedProps = useAnimatedProps(() => ({
    opacity: pointerOpacity.value,
  }));

  // Separate touch converters for upper and lower sections
  const touchToSvgUpper = useCallback((touchX: number, touchY: number) => {
    const svgX = (touchX / upperLayout.width) * viewBoxSize;
    const svgY = (touchY / upperLayout.height) * viewBoxSize;
    return { x: svgX, y: svgY };
  }, [upperLayout, viewBoxSize]);

  const touchToSvgLower = useCallback((touchX: number, touchY: number) => {
    const svgX = (touchX / lowerLayout.width) * viewBoxSize;
    const svgY = (touchY / lowerLayout.height) * viewBoxSize;
    return { x: svgX, y: svgY };
  }, [lowerLayout, viewBoxSize]);

  const getDistanceToPath = useCallback((pathProps: any, svgX: number, svgY: number, currentProgress: number) => {
    if (!pathProps) return { distance: Infinity, t: 0 };
    const totalLength = pathProps.getTotalLength();
    let minDist = Infinity;
    let bestT = currentProgress;
    const searchStart = Math.max(0, currentProgress - 0.02);
    const searchEnd = Math.min(1, currentProgress + 0.15);
    for (let t = searchStart; t <= searchEnd; t += 0.004) {
      const point = pathProps.getPointAtLength(t * totalLength);
      const dist = Math.sqrt(Math.pow(point.x - svgX, 2) + Math.pow(point.y - svgY, 2));
      if (dist < minDist) {
        minDist = dist;
        bestT = t;
      }
    }
    return { distance: minDist, t: bestT };
  }, []);

  const isNearStart = useCallback((pathProps: any, svgX: number, svgY: number) => {
    if (!pathProps) return false;
    const start = pathProps.getPointAtLength(0);
    const dist = Math.sqrt(Math.pow(start.x - svgX, 2) + Math.pow(start.y - svgY, 2));
    return dist < 40;
  }, []);

  // Move to next stroke or complete letter
  const advanceUpperStroke = useCallback(() => {
    const nextIndex = upperStrokeIndex + 1;
    if (nextIndex >= upperStrokesData.length) {
      setUppercaseComplete(true);
      setCurrentLetter('lowercase');
      setHasStartedLower(false);
      if (onProgressChange) runOnJS(onProgressChange)(1, 0);
    } else {
      setUpperStrokeIndex(nextIndex);
      setHasStartedUpper(false);
      currentStrokeProgress.value = 0;
      // Move cursor to start of next stroke
      const nextStroke = upperStrokesData[nextIndex];
      if (nextStroke?.props) {
        const start = nextStroke.props.getPointAtLength(0);
        upperCursorX.value = start.x;
        upperCursorY.value = start.y;
      }
    }
  }, [upperStrokeIndex, upperStrokesData, onProgressChange]);

  const advanceLowerStroke = useCallback(() => {
    const nextIndex = lowerStrokeIndex + 1;
    if (nextIndex >= lowerStrokesData.length) {
      setLowercaseComplete(true);
      if (onProgressChange) runOnJS(onProgressChange)(1, 1);
      if (onComplete) runOnJS(onComplete)();
    } else {
      setLowerStrokeIndex(nextIndex);
      setHasStartedLower(false);
      lowerCurrentProgress.value = 0;
      const nextStroke = lowerStrokesData[nextIndex];
      if (nextStroke?.props) {
        const start = nextStroke.props.getPointAtLength(0);
        lowerCursorX.value = start.x;
        lowerCursorY.value = start.y;
      }
    }
  }, [lowerStrokeIndex, lowerStrokesData, onProgressChange, onComplete]);

  // UPPERCASE gesture handler
  const handleUpperGesture = useCallback((event: any) => {
    if (!interactive || uppercaseComplete) return;
    const { x, y, state } = event.nativeEvent;

    const currentStroke = upperStrokesData[upperStrokeIndex];
    if (!currentStroke?.props) return;

    const svg = touchToSvgUpper(x, y);

    if (state === State.BEGAN || state === State.ACTIVE) {
      pointerOpacity.value = 0;

      if (!hasStartedUpper) {
        if (isNearStart(currentStroke.props, svg.x, svg.y)) {
          setHasStartedUpper(true);
          currentStrokeProgress.value = 0.01;
          const point = currentStroke.props.getPointAtLength(0);
          upperCursorX.value = point.x;
          upperCursorY.value = point.y;
        }
        return;
      }

      const { distance, t } = getDistanceToPath(currentStroke.props, svg.x, svg.y, currentStrokeProgress.value);
      const threshold = 35;

      if (distance < threshold && t >= currentStrokeProgress.value - 0.015) {
        const newProgress = Math.max(currentStrokeProgress.value, Math.min(1, t));
        currentStrokeProgress.value = newProgress;

        const point = currentStroke.props.getPointAtLength(newProgress * currentStroke.length);
        upperCursorX.value = point.x;
        upperCursorY.value = point.y;

        // Calculate overall progress
        const completedLength = upperStrokesData.slice(0, upperStrokeIndex).reduce((sum, s) => sum + s.length, 0);
        const totalLength = upperStrokesData.reduce((sum, s) => sum + s.length, 0);
        const overallProgress = (completedLength + newProgress * currentStroke.length) / totalLength;
        
        if (onProgressChange) {
          runOnJS(onProgressChange)(overallProgress, 0);
        }

        if (newProgress >= 0.9) {
          currentStrokeProgress.value = withTiming(1, { duration: 150 });
          const endPoint = currentStroke.props.getPointAtLength(currentStroke.length);
          upperCursorX.value = withTiming(endPoint.x, { duration: 150 });
          upperCursorY.value = withTiming(endPoint.y, { duration: 150 });
          setTimeout(() => runOnJS(advanceUpperStroke)(), 200);
        }
      }
    }

    if (state === State.END || state === State.CANCELLED) {
      if (!hasStartedUpper) {
        pointerOpacity.value = withRepeat(
          withSequence(withTiming(0.3, { duration: 500 }), withTiming(1, { duration: 500 })),
          -1, true
        );
      }
    }
  }, [interactive, uppercaseComplete, upperStrokesData, upperStrokeIndex, hasStartedUpper, touchToSvgUpper, isNearStart, getDistanceToPath, advanceUpperStroke, onProgressChange]);

  // LOWERCASE gesture handler
  const handleLowerGesture = useCallback((event: any) => {
    if (!interactive || !uppercaseComplete || lowercaseComplete) return;
    const { x, y, state } = event.nativeEvent;

    const currentStroke = lowerStrokesData[lowerStrokeIndex];
    if (!currentStroke?.props) return;

    const svg = touchToSvgLower(x, y);

    if (state === State.BEGAN || state === State.ACTIVE) {
      pointerOpacity.value = 0;

      if (!hasStartedLower) {
        if (isNearStart(currentStroke.props, svg.x, svg.y)) {
          setHasStartedLower(true);
          lowerCurrentProgress.value = 0.01;
          const point = currentStroke.props.getPointAtLength(0);
          lowerCursorX.value = point.x;
          lowerCursorY.value = point.y;
        }
        return;
      }

      const { distance, t } = getDistanceToPath(currentStroke.props, svg.x, svg.y, lowerCurrentProgress.value);
      const threshold = 35;

      if (distance < threshold && t >= lowerCurrentProgress.value - 0.015) {
        const newProgress = Math.max(lowerCurrentProgress.value, Math.min(1, t));
        lowerCurrentProgress.value = newProgress;

        const point = currentStroke.props.getPointAtLength(newProgress * currentStroke.length);
        lowerCursorX.value = point.x;
        lowerCursorY.value = point.y;

        const completedLength = lowerStrokesData.slice(0, lowerStrokeIndex).reduce((sum, s) => sum + s.length, 0);
        const totalLength = lowerStrokesData.reduce((sum, s) => sum + s.length, 0);
        const overallProgress = (completedLength + newProgress * currentStroke.length) / totalLength;

        if (onProgressChange) {
          runOnJS(onProgressChange)(1, overallProgress);
        }

        if (newProgress >= 0.9) {
          lowerCurrentProgress.value = withTiming(1, { duration: 150 });
          const endPoint = currentStroke.props.getPointAtLength(currentStroke.length);
          lowerCursorX.value = withTiming(endPoint.x, { duration: 150 });
          lowerCursorY.value = withTiming(endPoint.y, { duration: 150 });
          setTimeout(() => runOnJS(advanceLowerStroke)(), 200);
        }
      }
    }

    if (state === State.END || state === State.CANCELLED) {
      if (!hasStartedLower) {
        pointerOpacity.value = withRepeat(
          withSequence(withTiming(0.3, { duration: 500 }), withTiming(1, { duration: 500 })),
          -1, true
        );
      }
    }
  }, [interactive, uppercaseComplete, lowercaseComplete, lowerStrokesData, lowerStrokeIndex, hasStartedLower, touchToSvgLower, isNearStart, getDistanceToPath, advanceLowerStroke, onProgressChange]);

  // Calculate cumulative delay for animated guides
  const getAnimationDelay = (strokes: typeof upperStrokesData, index: number) => {
    let delay = 0;
    for (let i = 0; i < index; i++) {
      delay += (strokes[i].length / 200) * 1000 + 300; // duration + pause
    }
    return delay;
  };

  const getTotalAnimDuration = (strokes: typeof upperStrokesData) => {
    return strokes.reduce((sum, s) => sum + (s.length / 200) * 1000 + 300, 0) + 1000;
  };

  const renderLetterSvg = (
    strokesData: typeof upperStrokesData,
    currentIdx: number,
    progress: Animated.SharedValue<number>,
    cursorProps: any,
    complete: boolean,
    started: boolean,
    showPtr: boolean,
    lbl: string,
    isUpper: boolean
  ) => {
    const currentStroke = strokesData[currentIdx];
    const startPt = currentStroke?.props?.getPointAtLength(0) || { x: 50, y: 50 };

    return (
      <Svg width="100%" height="100%" viewBox={`0 0 ${viewBoxSize} ${viewBoxSize}`} preserveAspectRatio="xMidYMid meet">
        {/* White filled letter background with black outline */}
        {strokesData.map((stroke, i) => (
          <G key={`letter-bg-${i}`}>
            {/* Black outline (thicker) */}
            <Path
              d={stroke.path}
              stroke="#333333"
              strokeWidth={32}
              fill="none"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            {/* White fill inside */}
            <Path
              d={stroke.path}
              stroke="#FFFFFF"
              strokeWidth={26}
              fill="none"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </G>
        ))}

        {/* Red dashed guide path inside the white */}
        {!complete && strokesData.map((stroke, i) => (
          <Path
            key={`dashed-${i}`}
            d={stroke.path}
            stroke="#E53935"
            strokeWidth={3}
            fill="none"
            strokeDasharray="8,6"
            strokeLinecap="round"
          />
        ))}

        {/* Animated demo guide - shows stroke order with moving orange line */}
        {showGuide && !complete && strokesData.map((stroke, i) => (
          <AnimatedGuide
            key={`guide-${i}`}
            path={stroke.path}
            pathLength={stroke.length}
            delay={getAnimationDelay(strokesData, i)}
            duration={(stroke.length / 150) * 1000}
          />
        ))}

        {/* Completed strokes - red filled */}
        {strokesData.slice(0, currentIdx).map((stroke, i) => (
          <Path
            key={`done-${i}`}
            d={stroke.path}
            stroke={fillColor}
            strokeWidth={20}
            fill="none"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        ))}

        {/* Current stroke being traced */}
        {!complete && currentStroke && (
          <StrokeTracer
            path={currentStroke.path}
            pathLength={currentStroke.length}
            progress={progress}
            fillColor={fillColor}
            strokeWidth={20}
          />
        )}

        {/* All strokes filled when complete */}
        {complete && strokesData.map((stroke, i) => (
          <Path
            key={`full-${i}`}
            d={stroke.path}
            stroke={fillColor}
            strokeWidth={20}
            fill="none"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        ))}

        {/* Cursor */}
        <AnimatedCircle r={12} fill={cursorColor} stroke="#FFF" strokeWidth={3} animatedProps={cursorProps} />

        {/* Start pointer */}
        {interactive && showPtr && !complete && !started && (
          <G>
            <AnimatedCircle
              cx={startPt.x}
              cy={startPt.y}
              r={24}
              fill="rgba(229,57,53,0.3)"
              stroke="#E53935"
              strokeWidth={3}
              animatedProps={pointerAnimatedProps}
            />
            <SvgText x={startPt.x} y={startPt.y + 42} fontSize="12" fontWeight="bold" fill="#E53935" textAnchor="middle">
              {currentIdx > 0 ? `STROKE ${currentIdx + 1}` : 'START'}
            </SvgText>
          </G>
        )}

        {/* Completion check */}
        {complete && (
          <G transform={`translate(${viewBoxSize - 30}, 25)`}>
            <Circle cx={0} cy={0} r={16} fill="#4CAF50" />
            <Path d="M -7 0 L -2 5 L 7 -5" stroke="white" strokeWidth={3} fill="none" strokeLinecap="round" />
          </G>
        )}
      </Svg>
    );
  };

  return (
    <GestureHandlerRootView style={{ flex: 1, width: '100%' }}>
      <View style={[styles.container, { width: '100%', flex: 1, backgroundColor }]}>
        {/* Uppercase letter */}
        <View style={[styles.section, { flex: 1 }]}>
          <PanGestureHandler onGestureEvent={handleUpperGesture} onHandlerStateChange={handleUpperGesture} minDist={0} avgTouches>
            <AnimatedView 
              style={{ width: '100%', flex: 1 }}
              onLayout={(e) => setUpperLayout({ width: e.nativeEvent.layout.width, height: e.nativeEvent.layout.height })}
            >
              {renderLetterSvg(
                upperStrokesData,
                upperStrokeIndex,
                currentStrokeProgress,
                upperCursorAnimatedProps,
                uppercaseComplete,
                hasStartedUpper,
                currentLetter === 'uppercase',
                `${letterUpper}`,
                true
              )}
            </AnimatedView>
          </PanGestureHandler>
        </View>

        {/* Lowercase letter */}
        {!showUppercaseOnly && (
          <View style={[styles.section, { flex: 1 }]}>
            <PanGestureHandler onGestureEvent={handleLowerGesture} onHandlerStateChange={handleLowerGesture} minDist={0} avgTouches>
              <AnimatedView 
                style={{ width: '100%', flex: 1 }}
                onLayout={(e) => setLowerLayout({ width: e.nativeEvent.layout.width, height: e.nativeEvent.layout.height })}
              >
                {renderLetterSvg(
                  lowerStrokesData,
                  lowerStrokeIndex,
                  lowerCurrentProgress,
                  lowerCursorAnimatedProps,
                  lowercaseComplete,
                  hasStartedLower,
                  currentLetter === 'lowercase' && uppercaseComplete,
                  `${letterUpper.toLowerCase()}`,
                  false
                )}
              </AnimatedView>
            </PanGestureHandler>
          </View>
        )}
      </View>
    </GestureHandlerRootView>
  );
};

const styles = StyleSheet.create({
  container: { alignItems: 'center', justifyContent: 'center' },
  section: { width: '100%', alignItems: 'center', justifyContent: 'center' },
});

export default LetterTracing;
