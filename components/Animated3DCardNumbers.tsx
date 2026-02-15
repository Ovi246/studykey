import { Audio } from 'expo-av';
import * as Speech from 'expo-speech';
import React, { useEffect, useRef, useState } from 'react';
import { ImageSourcePropType, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { State, TapGestureHandler } from 'react-native-gesture-handler';
import Animated, {
    Easing,
    interpolate,
    useAnimatedStyle,
    useSharedValue,
    withTiming,
    FadeIn,
    FadeOut,
    SlideInDown,
    SlideOutUp
} from 'react-native-reanimated';
import { getGenericAudioUrl } from '../data/audioAssets';
import { ToddlerCard } from '../types/toddlerTypes';
import Confetti from './Confetti';
import CountingGrid from './CountingGrid';
import NumberTracing from './NumberTracing';

// Color palette for number cards (1-20)
const NUMBER_CARD_COLORS: Record<number, string> = {
    1: '#4FC3F7',   // Light Blue
    2: '#81C784',   // Green
    3: '#FFB74D',   // Orange
    4: '#BA68C8',   // Purple
    5: '#4DB6AC',   // Teal
    6: '#F06292',   // Pink
    7: '#64B5F6',   // Blue
    8: '#AED581',   // Light Green
    9: '#FF8A65',   // Deep Orange
    10: '#9575CD',  // Deep Purple
    11: '#4DD0E1',  // Cyan
    12: '#DCE775',  // Lime
    13: '#FFD54F',  // Amber
    14: '#7986CB',  // Indigo
    15: '#A1887F',  // Brown
    16: '#90A4AE',  // Blue Grey
    17: '#F48FB1',  // Light Pink
    18: '#80CBC4',  // Light Teal
    19: '#CE93D8',  // Light Purple
    20: '#FFAB91',  // Light Orange
};

interface Animated3DCardNumbersProps {
    card: ToddlerCard;
    showBack: boolean;
    onFlip: () => void;
    isAutoPlaying?: boolean;
    isPlayingAudio?: boolean;
    highlightedText?: string;
    getNumberImage: (objectName: string) => ImageSourcePropType | ImageSourcePropType[] | { source: ImageSourcePropType, scale?: number }[];
    playAudioWithHighlight: (audioType: 'word' | 'sentence' | 'count', text: string, cardId: number) => Promise<void>;
    playCountingAudio: (num: number) => Promise<void>;
    onTracingComplete?: () => void;
    onCountingComplete?: () => void;
}

// SK Logo component
const SKLogo = () => (
    <View style={styles.skLogo}>
        <Text style={styles.skLogoText}>SK</Text>
    </View>
);

const Animated3DCardNumbers: React.FC<Animated3DCardNumbersProps> = ({
    card,
    showBack,
    onFlip,
    isAutoPlaying = false,
    isPlayingAudio = false,
    highlightedText = '',
    getNumberImage,
    playAudioWithHighlight,
    playCountingAudio,
    onTracingComplete,
    onCountingComplete,
}) => {
    const doubleTapRef = useRef(null);

    const [isTracingDone, setIsTracingDone] = useState(false);
    const [tracingKey, setTracingKey] = useState(0);

    // Sequence state machine for counting flow
    type SequenceState = 'IDLE' | 'INTRO_NAME' | 'INTRO_SENTENCE' | 'LETS_COUNT' | 'AUTO_COUNTING' | 'PRE_INTERACTIVE' | 'INTERACTIVE' | 'COMPLETE';
    const [sequenceState, setSequenceState] = useState<SequenceState>('IDLE');
    const [autoCountComplete, setAutoCountComplete] = useState(false);
    const [interactiveCountComplete, setInteractiveCountComplete] = useState(false);

    // Refs for cleanup
    const isMountedRef = useRef(true);
    const abortControllerRef = useRef<AbortController | null>(null);

    // Confetti state
    const [showConfetti, setShowConfetti] = useState(false);

    // Get the number from the card's back.text (e.g., "One" -> 1, "Five" -> 5)
    const numberFromText = (text: string): number => {
        const numberWords: Record<string, number> = {
            'one': 1, 'two': 2, 'three': 3, 'four': 4, 'five': 5,
            'six': 6, 'seven': 7, 'eight': 8, 'nine': 9, 'ten': 10,
            'eleven': 11, 'twelve': 12, 'thirteen': 13, 'fourteen': 14, 'fifteen': 15,
            'sixteen': 16, 'seventeen': 17, 'eighteen': 18, 'nineteen': 19, 'twenty': 20,
        };
        return numberWords[text.toLowerCase()] || card.id;
    };

    const count = numberFromText(card.back.text);

    // Get card color based on number
    const cardColor = card.color || NUMBER_CARD_COLORS[count] || '#4FC3F7';

    // Darken color for border
    const darkenColor = (hex: string, percent: number) => {
        const num = parseInt(hex.replace('#', ''), 16);
        const amt = Math.round(2.55 * percent);
        const R = Math.max(0, (num >> 16) - amt);
        const G = Math.max(0, ((num >> 8) & 0x00FF) - amt);
        const B = Math.max(0, (num & 0x0000FF) - amt);
        return `#${(1 << 24 | R << 16 | G << 8 | B).toString(16).slice(1)}`;
    };

    const borderColor = darkenColor(cardColor, 15);

    // Handle retry - reset tracing
    const handleRetry = () => {
        setIsTracingDone(false);
        setTracingKey(prev => prev + 1);
    };

    // Cleanup on unmount - stop all audio
    useEffect(() => {
        isMountedRef.current = true;

        return () => {
            isMountedRef.current = false;

            // Stop TTS
            Speech.stop();

            // Abort ongoing sequence
            if (abortControllerRef.current) {
                abortControllerRef.current.abort();
            }
        };
    }, []);

    useEffect(() => {
        // Reset tracing when card changes
        setIsTracingDone(false);
        setTracingKey(prev => prev + 1);

        // Abort current sequence
        if (abortControllerRef.current) {
            abortControllerRef.current.abort();
        }

        // Stop TTS
        Speech.stop();

        // Reset sequence state
        setSequenceState('IDLE');
        setAutoCountComplete(false);
        setInteractiveCountComplete(false);
    }, [card.id]);

    // Animation values (same entrance as Animated3DCard)
    const translateX = useSharedValue(-150);
    const rotationZ = useSharedValue(-20);
    const scaleValue = useSharedValue(0.8);
    const opacityValue = useSharedValue(0);

    // 3D card rotation: 0 = front/tracing visible, 180 = back/counting visible
    // This single value drives both the entrance spin AND flip animation
    const cardRotation = useSharedValue(showBack ? 0 : 180);

    // Entire card animates together - entrance + rotateY spin (whole card rotates, not just faces)
    const entranceStyle = useAnimatedStyle(() => ({
        transform: [
            { perspective: 1200 },
            { translateX: translateX.value },
            { rotateY: `${cardRotation.value}deg` },
            { rotateZ: `${rotationZ.value}deg` },
            { scale: scaleValue.value },
        ],
        opacity: opacityValue.value,
    }));

    // Front face (tracing) - just opacity swap at 90deg, no transform
    const frontFaceStyle = useAnimatedStyle(() => ({
        opacity: interpolate(cardRotation.value, [0, 89, 90, 180], [1, 1, 0, 0]),
    }));

    // Back face (counting/image) - pre-flipped 180deg so content reads correctly when card is rotated
    const backFaceStyle = useAnimatedStyle(() => ({
        transform: [{ rotateY: '180deg' }],
        opacity: interpolate(cardRotation.value, [0, 89, 90, 180], [0, 0, 1, 1]),
    }));

    // Hint banner style - counter-rotate to keep upright when card flips
    const hintBannerStyle = useAnimatedStyle(() => ({
        transform: [{ rotateY: `${-cardRotation.value}deg` }],
    }));

    // Entrance animation on card change (matches Animated3DCard exactly)
    useEffect(() => {
        translateX.value = -150;
        rotationZ.value = -20;
        scaleValue.value = 0.8;
        opacityValue.value = 0;
        // Start from the OPPOSITE face so entrance always has a 180deg spin
        cardRotation.value = showBack ? 0 : 180;

        setTimeout(() => {
            translateX.value = withTiming(0, { duration: 1000 });
            rotationZ.value = withTiming(0, { duration: 1000 });
            scaleValue.value = withTiming(1, { duration: 1000 });
            opacityValue.value = withTiming(1, { duration: 1000 });
            // Spin to target face during entrance
            cardRotation.value = withTiming(showBack ? 180 : 0, { duration: 1000 });
        }, 50);
    }, [card]);

    // 3D flip animation when showBack changes (after entrance)
    useEffect(() => {
        cardRotation.value = withTiming(showBack ? 180 : 0, {
            duration: 600,
            easing: Easing.inOut(Easing.ease),
        });
    }, [showBack]);

    // Auto flip after tracing completes
    const handleTracingComplete = () => {
        setIsTracingDone(true);

        // Show confetti celebration
        setShowConfetti(true);

        if (onTracingComplete) onTracingComplete();

        // Auto flip to back (counting grid) after confetti
        setTimeout(() => {
            setShowConfetti(false);
            setTimeout(() => {
                onFlip();
            }, 300);
        }, 1500);
    };

    // Handle counting completion
    const handleCountingComplete = () => {
        if (onCountingComplete) onCountingComplete();
    };

    // Helper: Play generic audio ("Let's count", "Yay you got it") from Cloudinary or TTS fallback
    const playGenericAudio = async (text: string, signal?: AbortSignal): Promise<void> => {
        return new Promise(async (resolve, reject) => {
            // Check if already aborted
            if (signal?.aborted) {
                reject(new Error('Aborted'));
                return;
            }

            // Stop previous speech first
            Speech.stop();

            // Map text to audio ID
            const audioIdMap: Record<string, string> = {
                "Let's count": 'lets-count',
                "Yay you got it!": 'yay-you-got-it',
                "Amazing! You did it!": 'amazing-you-did-it',
            };

            const audioId = audioIdMap[text];
            const audioUrl = audioId ? getGenericAudioUrl(audioId) : null;

            // Try Cloudinary audio first
            if (audioUrl) {
                try {
                    console.log(`🎵 Playing generic audio from Cloudinary: ${text}`);
                    const { sound } = await Audio.Sound.createAsync(
                        { uri: audioUrl },
                        { shouldPlay: true }
                    );

                    sound.setOnPlaybackStatusUpdate((status) => {
                        if (status.isLoaded && status.didJustFinish) {
                            sound.unloadAsync();
                            if (!signal?.aborted && isMountedRef.current) {
                                resolve();
                            }
                        }
                    });

                    // Handle abort
                    if (signal) {
                        signal.addEventListener('abort', () => {
                            sound.unloadAsync();
                            reject(new Error('Aborted'));
                        });
                    }

                    return; // Exit early, audio is playing
                } catch (error) {
                    console.log(`⚠️ Cloudinary audio failed for "${text}", falling back to TTS:`, error);
                }
            }

            // Fallback to TTS
            console.log(`🔊 Using TTS for: "${text}"`);
            Speech.speak(text, {
                language: 'en-US',
                pitch: 1.2,
                rate: 0.8,
                onDone: () => {
                    if (!signal?.aborted && isMountedRef.current) {
                        resolve();
                    }
                },
                onError: () => {
                    if (!signal?.aborted && isMountedRef.current) {
                        resolve(); // Resolve anyway on error
                    }
                },
            });

            // Handle abort
            if (signal) {
                signal.addEventListener('abort', () => {
                    Speech.stop();
                    reject(new Error('Aborted'));
                });
            }
        });
    };

    // Main sequence orchestrator - runs when back face is shown (both auto-play and normal mode)
    useEffect(() => {
        if (!showBack) {
            // Reset sequence if back is not shown
            if (sequenceState !== 'IDLE') {
                // Abort ongoing sequence
                if (abortControllerRef.current) {
                    abortControllerRef.current.abort();
                }
                Speech.stop();
                setSequenceState('IDLE');
                setAutoCountComplete(false);
                setInteractiveCountComplete(false);
            }
            return;
        }

        const runSequence = async () => {
            console.log('🎬 Starting Numbers Sequence (Normal Mode)');

            // Create new abort controller for this sequence
            const controller = new AbortController();
            abortControllerRef.current = controller;
            const signal = controller.signal;

            try {
                // Wait for card flip animation to complete (600ms flip + 200ms buffer)
                console.log('⏳ Waiting for card animation to complete...');
                if (signal.aborted || !isMountedRef.current) return;
                await new Promise((resolve, reject) => {
                    const timeout = setTimeout(resolve, 800);
                    signal.addEventListener('abort', () => {
                        clearTimeout(timeout);
                        reject(new Error('Aborted'));
                    });
                });

                // Step 1: Play Name
                if (signal.aborted || !isMountedRef.current) return;
                setSequenceState('INTRO_NAME');
                console.log('🎵 Playing word audio...');
                await playAudioWithHighlight('word', card.front.text, card.id);

                if (signal.aborted || !isMountedRef.current) return;
                await new Promise((resolve, reject) => {
                    const timeout = setTimeout(resolve, 800);
                    signal.addEventListener('abort', () => {
                        clearTimeout(timeout);
                        reject(new Error('Aborted'));
                    });
                });

                // Step 2: Play Sentence
                if (card.front.sentence) {
                    if (signal.aborted || !isMountedRef.current) return;
                    setSequenceState('INTRO_SENTENCE');
                    console.log('🎵 Playing sentence audio...');
                    await playAudioWithHighlight('sentence', card.front.sentence, card.id);

                    if (signal.aborted || !isMountedRef.current) return;
                    await new Promise((resolve, reject) => {
                        const timeout = setTimeout(resolve, 1000);
                        signal.addEventListener('abort', () => {
                            clearTimeout(timeout);
                            reject(new Error('Aborted'));
                        });
                    });
                }

                // Step 3: "Let's count"
                if (signal.aborted || !isMountedRef.current) return;
                setSequenceState('LETS_COUNT');
                console.log('🎵 Playing "Let\'s count"...');
                await playGenericAudio("Let's count", signal);

                if (signal.aborted || !isMountedRef.current) return;
                await new Promise((resolve, reject) => {
                    const timeout = setTimeout(resolve, 1200);
                    signal.addEventListener('abort', () => {
                        clearTimeout(timeout);
                        reject(new Error('Aborted'));
                    });
                });

                // Step 4: Auto counting (handled by CountingGrid autoPlay)
                if (signal.aborted || !isMountedRef.current) return;
                console.log('🔢 Starting auto-counting...');
                setSequenceState('AUTO_COUNTING');
                // Grid will auto-count and call handleAutoCountComplete when done
            } catch (error: any) {
                if (error?.message !== 'Aborted') {
                    console.error('Sequence error:', error);
                }
            }
        };

        // Only start sequence if we're in IDLE state (prevents re-running)
        if (sequenceState === 'IDLE') {
            runSequence();
        }

        return () => {
            // Cleanup when effect re-runs or unmounts
            if (abortControllerRef.current) {
                abortControllerRef.current.abort();
            }
            Speech.stop();
        };
    }, [showBack, card.id]); // Removed sequenceState from dependencies!

    // Handle auto-counting completion
    const handleAutoCountComplete = async () => {
        console.log('✅ Auto counting done');
        setAutoCountComplete(true);

        const signal = abortControllerRef.current?.signal;

        try {
            // Wait for last number to sink in before celebration
            if (signal?.aborted || !isMountedRef.current) return;
            await new Promise((resolve, reject) => {
                const timeout = setTimeout(resolve, 1000);
                signal?.addEventListener('abort', () => {
                    clearTimeout(timeout);
                    reject(new Error('Aborted'));
                });
            });

            // Show confetti celebration
            setShowConfetti(true);

            // Step 5: "Yay you got it"
            if (signal?.aborted || !isMountedRef.current) return;
            await playGenericAudio("Yay you got it!", signal);

            if (signal?.aborted || !isMountedRef.current) return;
            await new Promise((resolve, reject) => {
                const timeout = setTimeout(resolve, 1000);
                signal?.addEventListener('abort', () => {
                    clearTimeout(timeout);
                    reject(new Error('Aborted'));
                });
            });

            // Hide confetti
            setShowConfetti(false);

            // Step 6: Switch to interactive mode
            if (signal?.aborted || !isMountedRef.current) return;
            setSequenceState('PRE_INTERACTIVE');

            await new Promise((resolve, reject) => {
                const timeout = setTimeout(resolve, 500);
                signal?.addEventListener('abort', () => {
                    clearTimeout(timeout);
                    reject(new Error('Aborted'));
                });
            });

            if (signal?.aborted || !isMountedRef.current) return;
            setSequenceState('INTERACTIVE');
            console.log('🖐️ Interactive mode ready');
        } catch (error: any) {
            if (error?.message !== 'Aborted') {
                console.error('Auto count complete error:', error);
            }
        }
    };

    // Handle interactive counting completion
    const handleInteractiveCountComplete = async () => {
        console.log('✅ Interactive counting done');
        setInteractiveCountComplete(true);

        const signal = abortControllerRef.current?.signal;

        try {
            // Wait for last tap to sink in before celebration
            if (signal?.aborted || !isMountedRef.current) return;
            await new Promise((resolve, reject) => {
                const timeout = setTimeout(resolve, 800);
                signal?.addEventListener('abort', () => {
                    clearTimeout(timeout);
                    reject(new Error('Aborted'));
                });
            });

            // Show confetti celebration
            setShowConfetti(true);

            // Step 7: "Amazing! You did it!"
            if (signal?.aborted || !isMountedRef.current) return;
            await playGenericAudio("Amazing! You did it!", signal);

            if (signal?.aborted || !isMountedRef.current) return;
            await new Promise((resolve, reject) => {
                const timeout = setTimeout(resolve, 1500);
                signal?.addEventListener('abort', () => {
                    clearTimeout(timeout);
                    reject(new Error('Aborted'));
                });
            });

            // Hide confetti
            setShowConfetti(false);

            // Step 8: Flip to tracing
            if (signal?.aborted || !isMountedRef.current) return;
            setSequenceState('COMPLETE');
            onFlip(); // Flip to front (tracing side)

            // Call the parent callback
            if (onCountingComplete) {
                onCountingComplete();
            }
        } catch (error: any) {
            if (error?.message !== 'Aborted') {
                console.error('Interactive count complete error:', error);
            }
        }
    };

    // Check if text should be highlighted (we play card.front.text audio, not card.back.text)
    const isNameHighlighted = highlightedText.toLowerCase() === card.front.text.toLowerCase();
    const isSentenceHighlighted = highlightedText === card.front.sentence;

    const handleDoubleTap = (event: any) => {
        if (event.nativeEvent.state === State.ACTIVE && !isAutoPlaying) {
            onFlip();
        }
    };

    if (!card || !card.front || !card.back || !card.front.text || !card.back.text) {
        return (
            <Animated.View style={[styles.cardContainer, entranceStyle]}>
                <View style={[styles.card, { justifyContent: 'center', alignItems: 'center' }]}>
                    <Text style={{ color: '#666', fontSize: 18 }}>Loading card...</Text>
                </View>
            </Animated.View>
        );
    }

    return (
        <Animated.View style={[styles.cardContainer, entranceStyle]}>
            <TapGestureHandler
                ref={doubleTapRef}
                numberOfTaps={2}
                onHandlerStateChange={handleDoubleTap}
            >
                <View style={[styles.card, { backgroundColor: cardColor }]}>
                    {/* Front Face - Number Tracing */}
                    <Animated.View style={[styles.frontFace, frontFaceStyle]} pointerEvents={showBack ? 'none' : 'auto'}>
                        {/* Circle indicator - TOP RIGHT on front */}
                        <View style={[styles.circleIndicator, styles.circleRight, { borderColor: borderColor }]} />

                        {/* Number Tracing Area */}
                        <View style={styles.tracingContainer}>
                            {isTracingDone ? (
                                <View style={styles.completeContainer}>
                                    {/* Big tick in center */}
                                    <View style={styles.completeBadgeLarge}>
                                        <Text style={styles.completeCheckLarge}>✓</Text>
                                    </View>

                                    {/* Retry button */}
                                    <TouchableOpacity style={styles.retryButton} onPress={handleRetry}>
                                        <Text style={styles.retryIcon}>↺</Text>
                                        <Text style={styles.retryText}>Retry</Text>
                                    </TouchableOpacity>
                                </View>
                            ) : (
                                <NumberTracing
                                    key={`tracing-${card.id}-${tracingKey}`}
                                    number={count}
                                    size={320}
                                    interactive={!isAutoPlaying}
                                    autoPlay={isAutoPlaying && card.id !== 1}
                                    backgroundColor="transparent"
                                    fillColor="#E53935"
                                    strokeColor="#333333"
                                    cursorColor="#E53935"
                                    traceDuration={1500}
                                    onComplete={handleTracingComplete}
                                />
                            )}
                        </View>

                        {/* SK Logo - bottom right */}
                        <SKLogo />
                    </Animated.View>

                    {/* Back Face - Counting Grid with Objects */}
                    <Animated.View style={[styles.backFace, backFaceStyle]} pointerEvents={!showBack ? 'none' : 'auto'}>
                        {/* Inner border */}
                        <View style={[styles.innerBorder, { borderColor: borderColor }]}>
                            {/* Circle indicator - TOP LEFT on back */}
                            <View style={[styles.circleIndicator, styles.circleLeft, { borderColor: borderColor }]} />

                            {/* Counting Grid Area */}
                            <View style={styles.countingContainer}>
                                <CountingGrid
                                    count={count}
                                    objectImage={getNumberImage(card.front.text)}
                                    objectName={card.front.text}
                                    autoPlay={sequenceState === 'AUTO_COUNTING'}
                                    countingDuration={1400}
                                    playCountingAudio={playCountingAudio}
                                    onCountComplete={sequenceState === 'INTERACTIVE' ? handleInteractiveCountComplete : handleAutoCountComplete}
                                    showCursor={sequenceState === 'AUTO_COUNTING'}
                                    interactive={sequenceState === 'INTERACTIVE'}
                                    onItemPress={(index) => {
                                        console.log(`User tapped item ${index + 1}`);
                                    }}
                                />
                            </View>

                            {/* Name with white overlay band */}
                            <View style={styles.nameOverlay}>
                                <Text style={[
                                    styles.objectName,
                                    isNameHighlighted && styles.highlightedName
                                ]}>
                                    {card.front.text}
                                </Text>
                            </View>

                            {/* Sentence below overlay */}
                            <View style={styles.sentenceContainer}>
                                {card.front?.sentence && (
                                    <Text style={[
                                        styles.objectSentence,
                                        isSentenceHighlighted && styles.highlightedSentence
                                    ]}>
                                        {card.front.sentence}
                                    </Text>
                                )}

                                {/* SK Logo */}
                                <SKLogo />
                            </View>
                        </View>
                    </Animated.View>
                </View>
            </TapGestureHandler>

            {/* Sequence hint banners - positioned above card with counter-rotation */}
            {showBack && (sequenceState === 'INTRO_NAME' || sequenceState === 'INTRO_SENTENCE') && (
                <Animated.View
                    entering={FadeIn.duration(300)}
                    exiting={FadeOut.duration(300)}
                    style={[styles.hintBanner, hintBannerStyle]}
                >
                    <Text style={styles.hintText}>👂 Listen and Watch</Text>
                </Animated.View>
            )}

            {showBack && sequenceState === 'LETS_COUNT' && (
                <Animated.View
                    entering={SlideInDown.duration(400)}
                    exiting={SlideOutUp.duration(300)}
                    style={[styles.hintBanner, styles.hintBannerGreen, hintBannerStyle]}
                >
                    <Text style={styles.hintText}>🎯 Let's Count!</Text>
                </Animated.View>
            )}

            {showBack && sequenceState === 'AUTO_COUNTING' && (
                <Animated.View
                    entering={FadeIn.duration(300)}
                    exiting={FadeOut.duration(300)}
                    style={[styles.hintBanner, styles.hintBannerBlue, hintBannerStyle]}
                >
                    <Text style={styles.hintText}>👀 Watch Me Count</Text>
                </Animated.View>
            )}

            {showBack && sequenceState === 'INTERACTIVE' && (
                <Animated.View
                    entering={SlideInDown.duration(500)}
                    exiting={SlideOutUp.duration(300)}
                    style={[styles.hintBanner, styles.hintBannerOrange, hintBannerStyle]}
                >
                    <Text style={styles.hintText}>👆 Your Turn! Tap to Count</Text>
                </Animated.View>
            )}

            {/* Confetti celebration overlay */}
            <Confetti show={showConfetti} />
        </Animated.View>
    );
};

const styles = StyleSheet.create({
    cardContainer: {
        width: 320,
        height: 520,
        justifyContent: 'center',
        alignItems: 'center',
        alignSelf: 'center',
    },
    card: {
        width: '100%',
        height: '100%',
        borderRadius: 24,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 8 },
        shadowOpacity: 0.3,
        shadowRadius: 12,
        elevation: 12,
        overflow: 'hidden',
    },
    frontFace: {
        position: 'absolute',
        width: '100%',
        height: '100%',
    },
    backFace: {
        position: 'absolute',
        width: '100%',
        height: '100%',
    },
    innerBorder: {
        flex: 1,
        margin: 0,
        borderRadius: 0,
        borderWidth: 0,
        overflow: 'hidden',
    },
    circleIndicator: {
        position: 'absolute',
        top: 8,
        width: 32,
        height: 32,
        borderRadius: 16,
        borderWidth: 2,
        backgroundColor: 'transparent',
        zIndex: 10,
    },
    circleLeft: {
        left: 12,
    },
    circleRight: {
        right: 12,
    },
    tracingContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        width: '100%',
    },
    completeContainer: {
        alignItems: 'center',
        justifyContent: 'center',
        flex: 1,
    },
    completeBadgeLarge: {
        width: 120,
        height: 120,
        borderRadius: 60,
        backgroundColor: '#4CAF50',
        justifyContent: 'center',
        alignItems: 'center',
        marginBottom: 24,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.3,
        shadowRadius: 8,
        elevation: 8,
    },
    completeCheckLarge: {
        fontSize: 72,
        color: 'white',
        fontWeight: 'bold',
    },
    retryButton: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: 'rgba(255,255,255,0.9)',
        paddingHorizontal: 24,
        paddingVertical: 12,
        borderRadius: 25,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.2,
        shadowRadius: 4,
        elevation: 4,
    },
    retryIcon: {
        fontSize: 24,
        color: '#333',
        marginRight: 8,
    },
    retryText: {
        fontSize: 18,
        fontWeight: '600',
        color: '#333',
    },
    countingContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        paddingTop: 50,
        paddingHorizontal: 10,
        paddingBottom: 0,
    },
    nameOverlay: {
        backgroundColor: 'rgba(255,255,255,0.5)',
        paddingVertical: 8,
        paddingHorizontal: 20,
        alignItems: 'center',
    },
    objectName: {
        fontSize: 36,
        fontWeight: 'bold',
        color: '#222',
        textAlign: 'center',
    },
    sentenceContainer: {
        paddingVertical: 12,
        paddingHorizontal: 16,
        alignItems: 'center',
        position: 'relative',
    },
    objectSentence: {
        fontSize: 18,
        color: '#333',
        textAlign: 'center',
        lineHeight: 24,
    },
    highlightedName: {
        backgroundColor: '#FFD700',
        color: '#000',
        paddingHorizontal: 8,
        borderRadius: 4,
    },
    highlightedSentence: {
        backgroundColor: '#FFD700',
        color: '#000',
        paddingHorizontal: 6,
        borderRadius: 4,
    },
    skLogo: {
        position: 'absolute',
        bottom: 10,
        right: 12,
        backgroundColor: '#1565C0',
        paddingHorizontal: 8,
        paddingVertical: 4,
        borderRadius: 6,
    },
    skLogoText: {
        color: 'white',
        fontWeight: 'bold',
        fontSize: 14,
    },
    hintBanner: {
        position: 'absolute',
        top: -70,
        left: 20,
        right: 20,
        alignItems: 'center',
        alignSelf: 'center',
        zIndex: 1000,
        backgroundColor: 'rgba(255, 215, 0, 0.95)',
        paddingVertical: 14,
        paddingHorizontal: 28,
        borderRadius: 30,
        marginHorizontal: 'auto',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.4,
        shadowRadius: 10,
        elevation: 10,
        borderWidth: 3,
        borderColor: 'rgba(255, 255, 255, 0.6)',
    },
    hintBannerGreen: {
        backgroundColor: 'rgba(76, 175, 80, 0.95)',
    },
    hintBannerBlue: {
        backgroundColor: 'rgba(33, 150, 243, 0.95)',
    },
    hintBannerOrange: {
        backgroundColor: 'rgba(255, 152, 0, 0.95)',
    },
    hintText: {
        fontSize: 22,
        fontWeight: 'bold',
        color: '#FFFFFF',
        textAlign: 'center',
        textShadowColor: 'rgba(0, 0, 0, 0.5)',
        textShadowOffset: { width: 0, height: 2 },
        textShadowRadius: 4,
        letterSpacing: 0.5,
    },
});

export default Animated3DCardNumbers;
