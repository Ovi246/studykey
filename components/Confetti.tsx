import React, { useEffect } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, {
    useSharedValue,
    useAnimatedStyle,
    withTiming,
    withDelay,
    withSequence,
    Easing,
    runOnJS
} from 'react-native-reanimated';

interface ConfettiProps {
    show: boolean;
    onComplete?: () => void;
}

const CONFETTI_PIECES = [
    { emoji: '🎉', delay: 0, x: -60, rotation: 360 },
    { emoji: '🎊', delay: 50, x: -40, rotation: -360 },
    { emoji: '⭐', delay: 100, x: -20, rotation: 360 },
    { emoji: '✨', delay: 150, x: 0, rotation: -360 },
    { emoji: '🌟', delay: 200, x: 20, rotation: 360 },
    { emoji: '💫', delay: 250, x: 40, rotation: -360 },
    { emoji: '🎉', delay: 300, x: 60, rotation: 360 },
    { emoji: '🎊', delay: 350, x: 80, rotation: -360 },
];

const ConfettiPiece: React.FC<{ emoji: string; delay: number; x: number; rotation: number; show: boolean }> = ({
    emoji,
    delay,
    x,
    rotation,
    show
}) => {
    const translateY = useSharedValue(-100);
    const opacity = useSharedValue(0);
    const scale = useSharedValue(0);
    const rotate = useSharedValue(0);

    useEffect(() => {
        if (show) {
            // Reset values
            translateY.value = -100;
            opacity.value = 0;
            scale.value = 0;
            rotate.value = 0;

            // Animate in with delay
            translateY.value = withDelay(
                delay,
                withSequence(
                    withTiming(100, { duration: 800, easing: Easing.out(Easing.quad) }),
                    withTiming(400, { duration: 600, easing: Easing.in(Easing.quad) })
                )
            );

            opacity.value = withDelay(
                delay,
                withSequence(
                    withTiming(1, { duration: 200 }),
                    withDelay(1000, withTiming(0, { duration: 400 }))
                )
            );

            scale.value = withDelay(
                delay,
                withSequence(
                    withTiming(1.5, { duration: 200, easing: Easing.out(Easing.back(2)) }),
                    withTiming(1, { duration: 100 })
                )
            );

            rotate.value = withDelay(
                delay,
                withTiming(rotation, { duration: 1400, easing: Easing.linear })
            );
        } else {
            opacity.value = 0;
        }
    }, [show]);

    const animatedStyle = useAnimatedStyle(() => ({
        transform: [
            { translateY: translateY.value },
            { translateX: x },
            { scale: scale.value },
            { rotate: `${rotate.value}deg` }
        ],
        opacity: opacity.value,
    }));

    return (
        <Animated.Text style={[styles.confettiPiece, animatedStyle]}>
            {emoji}
        </Animated.Text>
    );
};

const Confetti: React.FC<ConfettiProps> = ({ show, onComplete }) => {
    useEffect(() => {
        if (show && onComplete) {
            // Call onComplete after all animations finish
            const timer = setTimeout(() => {
                onComplete();
            }, 2000);
            return () => clearTimeout(timer);
        }
    }, [show, onComplete]);

    if (!show) return null;

    return (
        <View style={styles.container} pointerEvents="none">
            {CONFETTI_PIECES.map((piece, index) => (
                <ConfettiPiece
                    key={index}
                    emoji={piece.emoji}
                    delay={piece.delay}
                    x={piece.x}
                    rotation={piece.rotation}
                    show={show}
                />
            ))}
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        position: 'absolute',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        justifyContent: 'center',
        alignItems: 'center',
        zIndex: 1000,
    },
    confettiPiece: {
        position: 'absolute',
        fontSize: 32,
    },
});

export default Confetti;
