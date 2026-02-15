import React, { useEffect, useRef, useState } from 'react';
import { Image, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { State, TapGestureHandler } from 'react-native-gesture-handler';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withTiming
} from 'react-native-reanimated';
import { LETTER_CARD_COLORS, ToddlerCard } from '../types/toddlerTypes';
import LetterTracing from './LetterTracing';

interface Animated3DCardProps {
  card: ToddlerCard;
  showBack: boolean;
  onFlip: () => void;
  isAutoPlaying?: boolean;
  isPlayingAudio?: boolean;
  highlightedText?: string;
  renderWordText: (text: string, isHighlighted: boolean) => React.ReactNode;
  renderSentenceText: (text: string, isHighlighted: boolean) => React.ReactNode;
  getLetterImage: (letter: string) => { uri: string };
  getAnimalImage: (animalName: string) => any;
  categoryId: string;
  playAudioWithHighlight: (audioType: 'word' | 'sentence' | 'animal' | 'animal_sentence', text: string, cardId: number) => Promise<void>;
  onTracingComplete?: () => void;
  onTracingProgress?: (cardId: number, uppercase: boolean, lowercase: boolean) => void;
  initialTracingStatus?: { uppercase: boolean; lowercase: boolean };
  onAutoTracingComplete?: () => void; // Called when auto-tracing finishes in autoplay
}

// SK Logo component
const SKLogo = () => (
  <View style={styles.skLogo}>
    <Text style={styles.skLogoText}>SK</Text>
  </View>
);

const Animated3DCard: React.FC<Animated3DCardProps> = ({
  card,
  showBack,
  onFlip,
  isAutoPlaying = false,
  isPlayingAudio = false,
  highlightedText = '',
  renderWordText,
  renderSentenceText,
  getLetterImage,
  getAnimalImage,
  categoryId,
  playAudioWithHighlight,
  onTracingComplete,
  onTracingProgress,
  initialTracingStatus,
  onAutoTracingComplete,
}) => {
  const doubleTapRef = useRef(null);
  
  const [isTracingDone, setIsTracingDone] = useState(
    initialTracingStatus?.uppercase && initialTracingStatus?.lowercase
  );
  
  // Key to reset LetterTracing component
  const [tracingKey, setTracingKey] = useState(0);
  
  // Handle retry - reset tracing
  const handleRetry = () => {
    setIsTracingDone(false);
    setTracingKey(prev => prev + 1);
    if (onTracingProgress) {
      onTracingProgress(card.id, false, false);
    }
  };
  
  // Get card color based on letter
  const cardColor = card.color || LETTER_CARD_COLORS[card.front.text.toUpperCase()] || '#F9A825';
  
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
  
  useEffect(() => {
    // When autoplay starts, we want to start fresh regardless of saved status
    if (isAutoPlaying) {
      setIsTracingDone(false);
    } else {
      setIsTracingDone(
        initialTracingStatus?.uppercase && initialTracingStatus?.lowercase
      );
    }
  }, [initialTracingStatus, isAutoPlaying]);

  // Animation values
  const translateX = useSharedValue(-150);
  const rotationY = useSharedValue(180);
  const rotationZ = useSharedValue(-20);
  const scaleValue = useSharedValue(0.8);
  const opacityValue = useSharedValue(0);
  const targetRotationY = useSharedValue(0);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [
      { perspective: 1200 },
      { translateX: translateX.value },
      { rotateY: `${rotationY.value}deg` },
      { rotateZ: `${rotationZ.value}deg` },
      { scale: scaleValue.value },
    ],
  }));

  useEffect(() => {
    translateX.value = -150;
    rotationY.value = 180;
    rotationZ.value = -20;
    scaleValue.value = 0.8;
    opacityValue.value = 0;
    
    setTimeout(() => {
      targetRotationY.value = showBack ? 180 : 0;
      translateX.value = withTiming(0, { duration: 1000 });
      rotationY.value = withTiming(targetRotationY.value, { duration: 1000 });
      rotationZ.value = withTiming(0, { duration: 1000 });
      scaleValue.value = withTiming(1, { duration: 1000 });
      opacityValue.value = withTiming(1, { duration: 1000 });
    }, 50);
  }, [card]);

  // Auto flip after tracing completes
  const handleTracingComplete = () => {
    setIsTracingDone(true);
    if (onTracingComplete) onTracingComplete();
    if (onTracingProgress) onTracingProgress(card.id, true, true);
    
    // Auto flip to back (animal) after 1 second delay
    setTimeout(() => {
      onFlip();
    }, 1000);
  };

  // Check if text should be highlighted
  const isNameHighlighted = highlightedText.toLowerCase() === card.back.text.toLowerCase();
  const isSentenceHighlighted = highlightedText === card.back.sentence;

  const handleDoubleTap = (event: any) => {
    if (event.nativeEvent.state === State.ACTIVE && !isAutoPlaying) {
      onFlip();
    }
  };

  if (!card || !card.front || !card.back || !card.front.text || !card.back.text) {
    return (
      <Animated.View style={[styles.cardContainer, animatedStyle]}>
        <View style={[styles.card, { justifyContent: 'center', alignItems: 'center' }]}> 
          <Text style={{ color: '#666', fontSize: 18 }}>Loading card...</Text>
        </View>
      </Animated.View>
    );
  }

  return (
    <Animated.View style={[styles.cardContainer, animatedStyle]}>
      <TapGestureHandler
        ref={doubleTapRef}
        numberOfTaps={2}
        onHandlerStateChange={handleDoubleTap}
      >
        <View style={[styles.card, { backgroundColor: cardColor }]}>
          {/* Front Face - Letter Tracing */}
          <View style={[styles.frontFace, !showBack ? styles.visibleFace : styles.hiddenFace]}>
            {/* Circle indicator - TOP RIGHT on front */}
            <View style={[styles.circleIndicator, styles.circleRight, { borderColor: borderColor }]} />
                      
            {/* Letter Tracing Area - fills entire card */}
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
                <LetterTracing
                  key={`tracing-${card.id}-${tracingKey}`}
                  letter={card.front.text}
                  size={320}
                  compact={true}
                  showUppercaseOnly={false}
                  interactive={!isAutoPlaying}
                  autoPlay={isAutoPlaying && card.id !== 1}
                  backgroundColor="transparent"
                  fillColor="#E53935"
                  strokeColor="#333333"
                  cursorColor="#E53935"
                  traceDuration={1500}
                  onComplete={handleTracingComplete}
                  onProgressChange={(uppercaseProg, lowercaseProg) => {
                    const upperDone = uppercaseProg >= 0.95;
                    const lowerDone = lowercaseProg >= 0.95;
                    if (onTracingProgress && (upperDone || lowerDone)) {
                      onTracingProgress(card.id, upperDone, lowerDone);
                    }
                  }}
                />
              )}
            </View>
                      
            {/* SK Logo - bottom right */}
            <SKLogo />
          </View>

          {/* Back Face - Animal Image */}
          <View style={[styles.backFace, showBack ? styles.visibleFace : styles.hiddenFace]}>
            {/* Inner border */}
            <View style={[styles.innerBorder, { borderColor: borderColor }]}>
              {/* Circle indicator - TOP LEFT on back */}
              <View style={[styles.circleIndicator, styles.circleLeft, { borderColor: borderColor }]} />
              
              {/* Animal Image Area - larger with proper margins */}
              <View style={styles.animalContainer}>
                <Image 
                  source={getAnimalImage(card.back.text)} 
                  style={styles.animalImage}
                  resizeMode="contain" 
                />
              </View>
              
              {/* Name with white overlay band */}
              <View style={styles.nameOverlay}>
                <Text style={[
                  styles.animalName,
                  isNameHighlighted && styles.highlightedName
                ]}>
                  {card.back.text}
                </Text>
              </View>
              
              {/* Sentence below overlay - no background */}
              <View style={styles.sentenceContainer}>
                {card.back?.sentence && (
                  <Text style={[
                    styles.animalSentence,
                    isSentenceHighlighted && styles.highlightedSentence
                  ]}>
                    {card.back.sentence}
                  </Text>
                )}
                
                {/* SK Logo */}
                <SKLogo />
              </View>
            </View>
          </View>
        </View>
      </TapGestureHandler>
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
    backfaceVisibility: 'hidden',
  },
  backFace: {
    position: 'absolute',
    width: '100%',
    height: '100%',
    backfaceVisibility: 'hidden',
  },
  visibleFace: {
    opacity: 1,
  },
  hiddenFace: {
    opacity: 0,
    pointerEvents: 'none',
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
  completeBadge: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: '#4CAF50',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 16,
  },
  completeCheck: {
    fontSize: 48,
    color: 'white',
  },
  animalContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingTop: 50,
    paddingHorizontal: 15,
    paddingBottom: 0,
  },
  animalImage: {
    width: '100%',
    height: '100%',
  },
  nameOverlay: {
    backgroundColor: 'rgba(255,255,255,0.5)',
    paddingVertical: 8,
    paddingHorizontal: 20,
    alignItems: 'center',
  },
  animalName: {
    fontSize: 42,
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
  animalSentence: {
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
});

export default Animated3DCard;
