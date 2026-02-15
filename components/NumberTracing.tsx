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

// Number paths for digits 0-20 (optimized for tracing)
const NUMBER_PATHS: Record<string, string[]> = {
    '1': ['M 80 40 L 100 30 L 100 170'],
    '2': ['M 50 60 Q 50 30 100 30 Q 150 30 150 70 Q 150 100 100 130 L 50 170 L 150 170'],
    '3': ['M 50 40 Q 100 20 140 50 Q 160 80 100 100', 'M 100 100 Q 160 120 140 160 Q 100 190 50 160'],
    '4': ['M 130 170 L 130 30 L 40 120 L 160 120'],
    '5': ['M 140 30 L 60 30 L 50 90 Q 100 70 140 100 Q 160 140 100 170 Q 50 180 40 150'],
    '6': ['M 140 50 Q 100 20 60 60 Q 30 100 50 150 Q 80 190 120 170 Q 160 150 140 110 Q 120 80 80 100 Q 50 120 60 150'],
    '7': ['M 40 30 L 150 30 L 80 170'],
    '8': ['M 100 100 Q 50 80 60 50 Q 80 20 100 30 Q 140 20 150 50 Q 160 80 100 100', 'M 100 100 Q 40 120 50 150 Q 60 180 100 180 Q 140 180 150 150 Q 160 120 100 100'],
    '9': ['M 60 150 Q 100 180 140 140 Q 170 100 150 50 Q 120 10 80 30 Q 40 50 60 90 Q 80 120 120 100 Q 150 80 140 50'],
    '10': [
        // "1" on the left
        'M 25 40 L 45 30 L 45 170',
        // "0" on the right  
        'M 120 30 Q 80 30 80 100 Q 80 170 120 170 Q 160 170 160 100 Q 160 30 120 30'
    ],
    '11': [
        'M 50 40 L 70 30 L 70 170',
        'M 110 40 L 130 30 L 130 170'
    ],
    '12': [
        'M 20 40 L 40 30 L 40 170',
        'M 70 60 Q 70 30 110 30 Q 150 30 150 60 Q 150 90 110 120 L 70 160 L 160 160'
    ],
    '13': [
        'M 20 40 L 40 30 L 40 170',
        'M 70 40 Q 110 20 140 45 Q 155 70 110 95',
        'M 110 95 Q 155 115 140 150 Q 110 175 70 155'
    ],
    '14': [
        'M 20 40 L 40 30 L 40 170',
        'M 130 170 L 130 30 L 60 110 L 160 110'
    ],
    '15': [
        'M 20 40 L 40 30 L 40 170',
        'M 150 30 L 80 30 L 70 80 Q 110 65 145 90 Q 165 125 115 155 Q 75 175 60 145'
    ],
    '16': [
        'M 20 40 L 40 30 L 40 170',
        'M 155 50 Q 125 25 90 50 Q 65 80 75 125 Q 90 165 125 155 Q 155 140 150 110 Q 140 85 110 95 Q 80 105 85 130'
    ],
    '17': [
        'M 20 40 L 40 30 L 40 170',
        'M 65 30 L 160 30 L 105 170'
    ],
    '18': [
        'M 20 40 L 40 30 L 40 170',
        'M 115 95 Q 75 80 85 55 Q 100 30 115 35 Q 145 30 150 55 Q 160 80 115 95',
        'M 115 95 Q 65 110 75 140 Q 85 165 115 165 Q 145 165 155 140 Q 165 115 115 95'
    ],
    '19': [
        'M 20 40 L 40 30 L 40 170',
        'M 80 140 Q 110 165 145 135 Q 170 100 155 55 Q 130 20 100 35 Q 65 50 80 85 Q 95 110 130 95 Q 155 80 150 55'
    ],
    '20': [
        'M 45 50 Q 45 25 80 25 Q 115 25 115 55 Q 115 85 80 110 L 45 145 L 120 145',
        'M 155 25 Q 130 25 130 85 Q 130 145 155 145 Q 180 145 180 85 Q 180 25 155 25'
    ],
};

interface NumberTracingProps {
    number: number | string;
    size?: number;
    strokeColor?: string;
    fillColor?: string;
    cursorColor?: string;
    backgroundColor?: string;
    traceDuration?: number;
    autoPlay?: boolean;
    onComplete?: () => void;
    showGuide?: boolean;
    interactive?: boolean;
    onProgressChange?: (progress: number) => void;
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

const NumberTracing: React.FC<NumberTracingProps> = ({
    number = 1,
    size = 300,
    strokeColor = '#333333',
    fillColor = '#4CAF50',
    cursorColor = '#FF5722',
    backgroundColor = 'transparent',
    traceDuration = 2000,
    autoPlay = false,
    onComplete,
    showGuide = true,
    interactive = false,
    onProgressChange,
}) => {
    const [isComplete, setIsComplete] = useState(false);
    const [currentStrokeIndex, setCurrentStrokeIndex] = useState(0);
    const [hasStarted, setHasStarted] = useState(false);
    const [layout, setLayout] = useState({ width: size, height: size });

    const numberStr = String(number);
    const strokes = NUMBER_PATHS[numberStr] || NUMBER_PATHS['1'];

    // Get path properties for each stroke
    const getStrokeProps = useCallback((strokeArray: string[]) => {
        return strokeArray.map(stroke => {
            try {
                const props = new svgPathProperties(stroke);
                return { path: stroke, props, length: props.getTotalLength() };
            } catch {
                return { path: stroke, props: null, length: 100 };
            }
        });
    }, []);

    const strokesData = useMemo(() => getStrokeProps(strokes), [strokes]);

    // Progress for current stroke
    const currentStrokeProgress = useSharedValue(0);

    // Cursor position
    const cursorX = useSharedValue(100);
    const cursorY = useSharedValue(30);

    const pointerOpacity = useSharedValue(1);

    const viewBoxSize = 200;

    // Initialize cursor at start of first stroke
    useEffect(() => {
        if (strokesData[0]?.props) {
            const start = strokesData[0].props.getPointAtLength(0);
            cursorX.value = start.x;
            cursorY.value = start.y;
        }
        // Reset states
        setCurrentStrokeIndex(0);
        setHasStarted(false);
        setIsComplete(false);
        currentStrokeProgress.value = 0;
    }, [number]);

    useEffect(() => {
        if (interactive && !isComplete) {
            pointerOpacity.value = withRepeat(
                withSequence(
                    withTiming(0.3, { duration: 500 }),
                    withTiming(1, { duration: 500 })
                ),
                -1,
                true
            );
        }
    }, [interactive, isComplete]);

    // Auto-play tracing functionality
    useEffect(() => {
        if (autoPlay && interactive) {
            const autoPlayTimer = setTimeout(() => {
                if (!isComplete && strokesData.length > 0) {
                    setHasStarted(true);

                    const traceStroke = (strokeIndex: number) => {
                        if (strokeIndex >= strokesData.length) {
                            setIsComplete(true);
                            if (onProgressChange) {
                                runOnJS(onProgressChange)(1);
                            }
                            if (onComplete) {
                                runOnJS(onComplete)();
                            }
                            return;
                        }

                        setCurrentStrokeIndex(strokeIndex);
                        const currentStroke = strokesData[strokeIndex];

                        if (!currentStroke?.props) {
                            traceStroke(strokeIndex + 1);
                            return;
                        }

                        // Move cursor to start of this stroke
                        const startPoint = currentStroke.props.getPointAtLength(0);
                        cursorX.value = withTiming(startPoint.x, { duration: 200 });
                        cursorY.value = withTiming(startPoint.y, { duration: 200 });

                        // Reset progress for new stroke
                        currentStrokeProgress.value = 0;

                        // Start tracing after small delay
                        setTimeout(() => {
                            // Animate cursor along path
                            const totalLength = currentStroke.length;
                            const animDuration = traceDuration;
                            let startTime = Date.now();

                            const animateCursor = () => {
                                const elapsed = Date.now() - startTime;
                                const progress = Math.min(elapsed / animDuration, 1);

                                if (currentStroke.props) {
                                    const point = currentStroke.props.getPointAtLength(progress * totalLength);
                                    cursorX.value = point.x;
                                    cursorY.value = point.y;
                                }

                                currentStrokeProgress.value = progress;

                                if (progress < 1) {
                                    requestAnimationFrame(animateCursor);
                                } else {
                                    // Move to next stroke
                                    setTimeout(() => traceStroke(strokeIndex + 1), 300);
                                }
                            };

                            requestAnimationFrame(animateCursor);
                        }, 300);
                    };

                    traceStroke(0);
                }
            }, 500);

            return () => clearTimeout(autoPlayTimer);
        }
    }, [autoPlay, interactive, isComplete, strokesData, traceDuration, onComplete, onProgressChange]);

    const cursorAnimatedProps = useAnimatedProps(() => ({
        cx: cursorX.value,
        cy: cursorY.value,
    }));

    const pointerAnimatedProps = useAnimatedProps(() => ({
        opacity: pointerOpacity.value,
    }));

    const touchToSvg = useCallback((touchX: number, touchY: number) => {
        const svgX = (touchX / layout.width) * viewBoxSize;
        const svgY = (touchY / layout.height) * viewBoxSize;
        return { x: svgX, y: svgY };
    }, [layout, viewBoxSize]);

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

    // Move to next stroke or complete
    const advanceStroke = useCallback(() => {
        const nextIndex = currentStrokeIndex + 1;
        if (nextIndex >= strokesData.length) {
            setIsComplete(true);
            if (onProgressChange) runOnJS(onProgressChange)(1);
            if (onComplete) runOnJS(onComplete)();
        } else {
            setCurrentStrokeIndex(nextIndex);
            setHasStarted(false);
            currentStrokeProgress.value = 0;
            const nextStroke = strokesData[nextIndex];
            if (nextStroke?.props) {
                const start = nextStroke.props.getPointAtLength(0);
                cursorX.value = start.x;
                cursorY.value = start.y;
            }
        }
    }, [currentStrokeIndex, strokesData, onProgressChange, onComplete]);

    // Gesture handler for interactive tracing
    const handleGesture = useCallback((event: any) => {
        if (!interactive || isComplete) return;
        const { x, y, state } = event.nativeEvent;

        const currentStroke = strokesData[currentStrokeIndex];
        if (!currentStroke?.props) return;

        const svg = touchToSvg(x, y);

        if (state === State.BEGAN || state === State.ACTIVE) {
            pointerOpacity.value = 0;

            if (!hasStarted) {
                if (isNearStart(currentStroke.props, svg.x, svg.y)) {
                    setHasStarted(true);
                    currentStrokeProgress.value = 0.01;
                    const point = currentStroke.props.getPointAtLength(0);
                    cursorX.value = point.x;
                    cursorY.value = point.y;
                }
                return;
            }

            const { distance, t } = getDistanceToPath(currentStroke.props, svg.x, svg.y, currentStrokeProgress.value);
            const threshold = 35;

            if (distance < threshold && t >= currentStrokeProgress.value - 0.015) {
                const newProgress = Math.max(currentStrokeProgress.value, Math.min(1, t));
                currentStrokeProgress.value = newProgress;

                const point = currentStroke.props.getPointAtLength(newProgress * currentStroke.length);
                cursorX.value = point.x;
                cursorY.value = point.y;

                // Calculate overall progress
                const completedLength = strokesData.slice(0, currentStrokeIndex).reduce((sum, s) => sum + s.length, 0);
                const totalLength = strokesData.reduce((sum, s) => sum + s.length, 0);
                const overallProgress = (completedLength + newProgress * currentStroke.length) / totalLength;

                if (onProgressChange) {
                    runOnJS(onProgressChange)(overallProgress);
                }

                if (newProgress >= 0.9) {
                    currentStrokeProgress.value = withTiming(1, { duration: 150 });
                    const endPoint = currentStroke.props.getPointAtLength(currentStroke.length);
                    cursorX.value = withTiming(endPoint.x, { duration: 150 });
                    cursorY.value = withTiming(endPoint.y, { duration: 150 });
                    setTimeout(() => runOnJS(advanceStroke)(), 200);
                }
            }
        }

        if (state === State.END || state === State.CANCELLED) {
            if (!hasStarted) {
                pointerOpacity.value = withRepeat(
                    withSequence(withTiming(0.3, { duration: 500 }), withTiming(1, { duration: 500 })),
                    -1, true
                );
            }
        }
    }, [interactive, isComplete, strokesData, currentStrokeIndex, hasStarted, touchToSvg, isNearStart, getDistanceToPath, advanceStroke, onProgressChange]);

    // Calculate cumulative delay for animated guides
    const getAnimationDelay = (strokesToAnimate: typeof strokesData, index: number) => {
        let delay = 0;
        for (let i = 0; i < index; i++) {
            delay += (strokesToAnimate[i].length / 200) * 1000 + 300;
        }
        return delay;
    };

    const currentStroke = strokesData[currentStrokeIndex];
    const startPt = currentStroke?.props?.getPointAtLength(0) || { x: 100, y: 30 };

    return (
        <GestureHandlerRootView style={{ flex: 1, width: '100%' }}>
            <View style={[styles.container, { width: '100%', flex: 1, backgroundColor }]}>
                <PanGestureHandler onGestureEvent={handleGesture} onHandlerStateChange={handleGesture} minDist={0} avgTouches>
                    <AnimatedView
                        style={{ width: '100%', flex: 1 }}
                        onLayout={(e) => setLayout({ width: e.nativeEvent.layout.width, height: e.nativeEvent.layout.height })}
                    >
                        <Svg width="100%" height="100%" viewBox={`0 0 ${viewBoxSize} ${viewBoxSize}`} preserveAspectRatio="xMidYMid meet">
                            {/* Number background with outline */}
                            {strokesData.map((stroke, i) => (
                                <G key={`bg-${i}`}>
                                    {/* Black outline */}
                                    <Path
                                        d={stroke.path}
                                        stroke="#333333"
                                        strokeWidth={32}
                                        fill="none"
                                        strokeLinecap="round"
                                        strokeLinejoin="round"
                                    />
                                    {/* White fill */}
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

                            {/* Dashed guide */}
                            {!isComplete && strokesData.map((stroke, i) => (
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

                            {/* Animated demo guide */}
                            {showGuide && !isComplete && strokesData.map((stroke, i) => (
                                <AnimatedGuide
                                    key={`guide-${i}`}
                                    path={stroke.path}
                                    pathLength={stroke.length}
                                    delay={getAnimationDelay(strokesData, i)}
                                    duration={(stroke.length / 150) * 1000}
                                />
                            ))}

                            {/* Completed strokes */}
                            {strokesData.slice(0, currentStrokeIndex).map((stroke, i) => (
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
                            {!isComplete && currentStroke && (
                                <StrokeTracer
                                    path={currentStroke.path}
                                    pathLength={currentStroke.length}
                                    progress={currentStrokeProgress}
                                    fillColor={fillColor}
                                    strokeWidth={20}
                                />
                            )}

                            {/* All strokes when complete */}
                            {isComplete && strokesData.map((stroke, i) => (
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
                            <AnimatedCircle r={12} fill={cursorColor} stroke="#FFF" strokeWidth={3} animatedProps={cursorAnimatedProps} />

                            {/* Start pointer */}
                            {interactive && !isComplete && !hasStarted && (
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
                                        {currentStrokeIndex > 0 ? `STROKE ${currentStrokeIndex + 1}` : 'START'}
                                    </SvgText>
                                </G>
                            )}

                            {/* Completion check */}
                            {isComplete && (
                                <G transform={`translate(${viewBoxSize - 30}, 25)`}>
                                    <Circle cx={0} cy={0} r={16} fill="#4CAF50" />
                                    <Path d="M -7 0 L -2 5 L 7 -5" stroke="white" strokeWidth={3} fill="none" strokeLinecap="round" />
                                </G>
                            )}
                        </Svg>
                    </AnimatedView>
                </PanGestureHandler>
            </View>
        </GestureHandlerRootView>
    );
};

const styles = StyleSheet.create({
    container: { alignItems: 'center', justifyContent: 'center' },
});

export default NumberTracing;
