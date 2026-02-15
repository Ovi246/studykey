import React, { useCallback, useEffect, useState } from 'react';
import { Image, ImageSourcePropType, Pressable, StyleSheet, Text, View } from 'react-native';
import Animated, {
    Easing,
    useAnimatedStyle,
    useSharedValue,
    withSequence,
    withSpring,
    withTiming,
    ZoomIn
} from 'react-native-reanimated';

interface CountingGridProps {
    count: number;                     // Number of items to show (1-20)
    objectImage: ImageSourcePropType | ImageSourcePropType[];  // The image or array of images to repeat
    objectName?: string;               // Name of the object (for accessibility)
    autoPlay?: boolean;                // If true, starts counting animation automatically
    onCountComplete?: () => void;      // Called when all items have appeared
    countingDuration?: number;         // Time between each item popup (ms)
    playCountingAudio?: (num: number) => Promise<void>;  // Function to play audio for each number
    showCursor?: boolean;              // Whether to show the pointing cursor
    interactive?: boolean;             // If true, enables tap-to-count mode
    onItemPress?: (index: number) => void; // Called when user taps an item in interactive mode
}

// Calculate optimal grid layout to maximize item size
const calculateBestGrid = (count: number, width: number, height: number) => {
    if (width === 0 || height === 0) return { rows: 1, cols: 1, cellWidth: 0, cellHeight: 0 };

    let bestSize = 0;
    let bestRows = 1;
    let bestCols = count;
    let bestCellWidth = width;
    let bestCellHeight = height / count;

    // Try all possible column counts from 1 to count
    for (let cols = 1; cols <= count; cols++) {
        const rows = Math.ceil(count / cols);

        // Calculate slot size
        const sizeX = width / cols;
        const sizeY = height / rows;
        // The limiting dimension determines the "square" fit, which is a good proxy for general "bigness"
        const size = Math.min(sizeX, sizeY);

        if (size > bestSize) {
            bestSize = size;
            bestRows = rows;
            bestCols = cols;
            bestCellWidth = sizeX;
            bestCellHeight = sizeY;
        }
    }

    // Return full cell dimensions with a small buffer for spacing
    return {
        rows: bestRows,
        cols: bestCols,
        cellWidth: bestCellWidth * 0.96,
        cellHeight: bestCellHeight * 0.96
    };
};

// Single animated item component - images are ALWAYS visible
const CountingItem: React.FC<{
    image: ImageSourcePropType | ImageSourcePropType[] | { source: ImageSourcePropType, scale?: number }[];
    index: number;
    isCounted: boolean;
    isHighlighted: boolean;
    width: number;
    height: number;
}> = ({ image, index, isCounted, isHighlighted, width, height }) => {
    const highlightScale = useSharedValue(1);

    // Determine which image to show and if it has a custom scale
    let currentImageSource: ImageSourcePropType;
    let customScale = 1;

    if (Array.isArray(image)) {
        const item = image[index % image.length];
        if (typeof item === 'object' && item !== null && 'source' in item) {
            // @ts-ignore - Runtime check above confirms existence
            currentImageSource = item.source;
            // @ts-ignore
            customScale = item.scale || 1;
        } else {
            currentImageSource = item as ImageSourcePropType;
        }
    } else {
        currentImageSource = image as ImageSourcePropType;
    }

    useEffect(() => {
        if (isHighlighted) {
            // Pulse animation when cursor points at this item
            highlightScale.value = withSequence(
                withTiming(1.25, { duration: 200, easing: Easing.out(Easing.ease) }),
                withTiming(1, { duration: 200, easing: Easing.in(Easing.ease) })
            );
        }
    }, [isHighlighted]);

    const animatedStyle = useAnimatedStyle(() => ({
        transform: [{ scale: highlightScale.value }],
    }));

    const imageSizePercent = `${100 * customScale}%`;

    return (
        <Animated.View
            style={[
                styles.itemContainer,
                {
                    width: width,
                    height: height,
                    overflow: 'visible',
                },
                animatedStyle,
            ]}
        >
            <Image
                source={currentImageSource}
                style={[
                    styles.itemImage,
                    {
                        width: imageSizePercent as any,
                        height: imageSizePercent as any,
                        opacity: isCounted ? 1 : 0.5,
                    }
                ]}
                resizeMode="contain"
            />
        </Animated.View>
    );
};

// Animated cursor/pointer component
const CountingCursor: React.FC<{
    x: number;
    y: number;
    visible: boolean;
}> = ({ x, y, visible }) => {
    const translateX = useSharedValue(x);
    const translateY = useSharedValue(y);
    const opacity = useSharedValue(0);

    useEffect(() => {
        translateX.value = withSpring(x, { damping: 15, stiffness: 100 });
        translateY.value = withSpring(y, { damping: 15, stiffness: 100 });
    }, [x, y]);

    useEffect(() => {
        opacity.value = withTiming(visible ? 1 : 0, { duration: 200 });
    }, [visible]);

    const animatedStyle = useAnimatedStyle(() => ({
        transform: [
            { translateX: translateX.value },
            { translateY: translateY.value },
        ],
        opacity: opacity.value,
    }));

    return (
        <Animated.View style={[styles.cursor, animatedStyle]}>
            <Text style={styles.cursorEmoji}>👆</Text>
        </Animated.View>
    );
};

const CountingGrid: React.FC<CountingGridProps> = ({
    count,
    objectImage,
    objectName = 'item',
    autoPlay = false,
    onCountComplete,
    countingDuration = 800,
    playCountingAudio,
    showCursor = true,
    interactive = false,
    onItemPress,
}) => {
    const [visibleCount, setVisibleCount] = useState(0);
    const [currentHighlight, setCurrentHighlight] = useState(-1);
    const [containerSize, setContainerSize] = useState({ width: 0, height: 0 });
    const [isAnimating, setIsAnimating] = useState(false);
    const [userCount, setUserCount] = useState(0); // Track user's manual counting progress

    // Refs to track mounting and cancellation
    const isMounted = React.useRef(true);
    const abortController = React.useRef<AbortController | null>(null);

    // Track component mount status
    useEffect(() => {
        isMounted.current = true;
        return () => {
            isMounted.current = false;
            // Cancel any ongoing animation
            if (abortController.current) {
                abortController.current.abort();
            }
        };
    }, []);

    // Reset state when count or object changes (new card)
    useEffect(() => {
        if (!autoPlay) {
            setVisibleCount(0);
            setCurrentHighlight(-1);
        }
        // Reset user count when switching modes
        setUserCount(0);
    }, [count, objectImage, autoPlay]);

    // Calculate best layout derived from container size
    const { rows, cols, cellWidth, cellHeight } = calculateBestGrid(count, containerSize.width, containerSize.height);

    // Calculate item positions for cursor
    const getItemPosition = useCallback((index: number) => {
        if (cols === 0) return { x: 0, y: 0 };

        // Calculate grid dimensions
        const gridWidth = cols * (containerSize.width / cols);
        const gridHeight = rows * (containerSize.height / rows);

        // Center the grid in container (though our logic tries to fill it)
        const startX = (containerSize.width - gridWidth) / 2;
        const startY = (containerSize.height - gridHeight) / 2;

        const row = Math.floor(index / cols);
        const col = index % cols;

        // Slot dimensions
        const slotW = containerSize.width / cols;
        const slotH = containerSize.height / rows;

        return {
            x: startX + col * slotW + slotW / 2 - 15, // Center of slot
            y: startY + row * slotH + slotH / 2 + 10,
        };
    }, [rows, cols, containerSize]);

    // Start counting animation
    const startCounting = useCallback(async () => {
        // Cancel previous animation if any
        if (abortController.current) {
            abortController.current.abort();
        }

        // Create new controller for this run
        const controller = new AbortController();
        abortController.current = controller;
        const signal = controller.signal;

        setIsAnimating(true);
        setVisibleCount(0);
        setCurrentHighlight(-1);

        try {
            for (let i = 0; i < count; i++) {
                if (signal.aborted || !isMounted.current) break;

                // Show item
                setVisibleCount(i + 1);
                setCurrentHighlight(i);

                // Play audio for this number
                if (playCountingAudio) {
                    try {
                        // We await audio but also check abort status after
                        await playCountingAudio(i + 1);
                    } catch (error) {
                        console.log(`Audio error for ${i + 1}:`, error);
                    }
                }

                if (signal.aborted || !isMounted.current) break;

                // Wait before next item
                await new Promise(resolve => {
                    const timeout = setTimeout(resolve, countingDuration);
                    // Hook up abort signal to clear timeout
                    signal.addEventListener('abort', () => clearTimeout(timeout));
                });

                if (signal.aborted || !isMounted.current) break;

                // Remove highlight after a short delay
                setCurrentHighlight(-1);
                await new Promise(resolve => setTimeout(resolve, 100));
            }

            if (!signal.aborted && isMounted.current) {
                setIsAnimating(false);
                if (onCountComplete) {
                    onCountComplete();
                }
            }
        } catch (err) {
            // Ignore abort errors
        }
    }, [count, countingDuration, playCountingAudio, onCountComplete]);

    // Auto-play on mount if enabled
    useEffect(() => {
        if (autoPlay) {
            // Slight delay to allow layout to settle and ensure clean start
            const timer = setTimeout(() => {
                if (isMounted.current) {
                    startCounting();
                }
            }, 500);
            return () => clearTimeout(timer);
        } else {
            // If not autoplaying, stop any existing animation and reset
            if (abortController.current) {
                abortController.current.abort();
            }
            setVisibleCount(0);
            setIsAnimating(false);
        }
    }, [autoPlay, count, objectImage]);

    // Handle item press in interactive mode
    const handleItemPress = useCallback((index: number) => {
        if (!interactive || isAnimating) return;

        // Only allow pressing the next item in sequence
        if (index !== userCount) return;

        // Show this item
        setVisibleCount(prev => prev + 1);
        setCurrentHighlight(index);

        // Play counting audio
        if (playCountingAudio) {
            playCountingAudio(index + 1);
        }

        // Call parent callback
        if (onItemPress) {
            onItemPress(index);
        }

        // Update user count
        const newCount = userCount + 1;
        setUserCount(newCount);

        // Remove highlight after a short delay
        setTimeout(() => {
            setCurrentHighlight(-1);
        }, 300);

        // Check if counting is complete
        if (newCount >= count) {
            setTimeout(() => {
                if (onCountComplete) {
                    onCountComplete();
                }
            }, 500);
        }
    }, [interactive, isAnimating, userCount, count, playCountingAudio, onItemPress, onCountComplete]);

    // Get cursor position
    const cursorPos = currentHighlight >= 0
        ? getItemPosition(currentHighlight)
        : { x: 0, y: 0 };

    return (
        <View style={styles.container}>
            <View
                style={styles.gridContainer}
                onLayout={(e) => setContainerSize({
                    width: e.nativeEvent.layout.width,
                    height: e.nativeEvent.layout.height,
                })}
            >
                <View style={[styles.grid, { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', alignItems: 'center' }]}>
                    {containerSize.width > 0 && Array.from({ length: count }, (_, i) => {
                        const itemComponent = (
                            <CountingItem
                                key={i}
                                image={objectImage}
                                index={i}
                                isCounted={i < visibleCount}
                                isHighlighted={i === currentHighlight}
                                width={cellWidth}
                                height={cellHeight}
                            />
                        );

                        // Wrap in Pressable if interactive mode
                        if (interactive) {
                            return (
                                <Pressable
                                    key={i}
                                    onPress={() => handleItemPress(i)}
                                    style={{ width: cellWidth, height: cellHeight }}
                                >
                                    {itemComponent}
                                </Pressable>
                            );
                        }

                        return itemComponent;
                    })}
                </View>

                {/* Cursor */}
                {showCursor && (
                    <CountingCursor
                        x={cursorPos.x}
                        y={cursorPos.y}
                        visible={currentHighlight >= 0}
                    />
                )}
            </View>

            {/* Count display */}
            {isAnimating && currentHighlight >= 0 && (
                <Animated.View
                    entering={ZoomIn.duration(200)}
                    style={styles.countBadge}
                >
                    <Text style={styles.countText}>{currentHighlight + 1}</Text>
                </Animated.View>
            )}
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        width: '100%',
        position: 'relative',
    },
    gridContainer: {
        flex: 1,
        width: '100%',
        position: 'relative',
        padding: 4, // Reduced padding
    },
    grid: {
        flex: 1,
        width: '100%',
        alignContent: 'center',
    },
    itemContainer: {
        justifyContent: 'center',
        alignItems: 'center',
        // Removed padding: 4
    },
    itemImage: {
        // Removed borderRadius
    },
    // Removed highlightBorder
    cursor: {
        position: 'absolute',
        width: 40,
        height: 40,
        justifyContent: 'center',
        alignItems: 'center',
        zIndex: 100,
    },
    cursorEmoji: {
        fontSize: 32,
        transform: [{ rotate: '-10deg' }],
    },
    countBadge: {
        position: 'absolute',
        top: 10,
        right: 10,
        width: 50,
        height: 50,
        borderRadius: 25,
        backgroundColor: '#4CAF50',
        justifyContent: 'center',
        alignItems: 'center',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.3,
        shadowRadius: 4,
        elevation: 5,
    },
    countText: {
        fontSize: 24,
        fontWeight: 'bold',
        color: 'white',
    },
});

export default CountingGrid;
