import React, { useEffect } from 'react';
import { Image, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import Animated, {
    useAnimatedStyle,
    useSharedValue,
    withTiming
} from 'react-native-reanimated';
import { ToddlerCard } from '../types/toddlerTypes';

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
}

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
  playAudioWithHighlight
}) => {
  // For entrance animation - start from outside the view with tilted position
  const translateX = useSharedValue(-150); // Start more in view (was -300, now -150)
  const rotationY = useSharedValue(180); // Start showing the back face
  const rotationZ = useSharedValue(-20); // The "tilted" flight angle
  const scaleValue = useSharedValue(0.8); // Slightly smaller to look further away
  const opacityValue = useSharedValue(0); // Start transparent

  // Animation for the card entrance and flip effect
  const animatedStyle = useAnimatedStyle(() => {
    return {
      transform: [
        { perspective: 1200 }, // Sets the 3D 'depth' - must be first
        { translateX: translateX.value },    // Moves it from outside the view to center
        { rotateY: `${rotationY.value}deg` },   // The rotation that will be animated
        { rotateZ: `${rotationZ.value}deg` },  // The "flying" lean (Diagonal tilt)
        { scale: scaleValue.value },         // Slightly smaller to look further away
      ],
      
    };
  });

  // Animation control - track the target values
  const targetRotationY = useSharedValue(0); // Start with front face as default
  const targetRotationZ = useSharedValue(0); // Straighten the tilt
  const targetScale = useSharedValue(1); // Normal size
  const targetOpacity = useSharedValue(1); // Fully visible
  
  // Set entrance animation when component mounts or card changes
  useEffect(() => {
    // Reset to initial state
    translateX.value = -150; // Start more in view (was -300, now -150)
    rotationY.value = 180; // Start showing the back face
    rotationZ.value = -20; // The "tilted" flight angle
    scaleValue.value = 0.8; // Slightly smaller to look further away
    opacityValue.value = 0; // Start transparent
    
    // Small delay to ensure the reset is applied before starting the animation
    setTimeout(() => {
      // First set the target values based on initial showBack state
      targetRotationY.value = showBack ? 180 : 0;
      targetRotationZ.value = 0; // Always straighten the tilt
      targetScale.value = 1;
      targetOpacity.value = 1;
      
      // Animate all properties simultaneously
      translateX.value = withTiming(0, { duration: 3000 }); // Move from outside to center
      rotationY.value = withTiming(targetRotationY.value, { duration: 3000 }); // Rotate to target
      rotationZ.value = withTiming(targetRotationZ.value, { duration: 3000 }); // Straighten the tilt
      scaleValue.value = withTiming(targetScale.value, { duration: 3000 }); // Scale to normal size
      opacityValue.value = withTiming(targetOpacity.value, { duration: 3000 }); // Fade in
    }, 50); // Small delay to ensure state is reset
  }, [card]); // Re-run when card changes

  // Show loading state if card is not defined or doesn't have required properties
  if (!card || !card.front || !card.back || !card.front.text || !card.back.text) {
    return (
      <Animated.View style={[styles.cardContainer, animatedStyle]}>
        <View style={[styles.card, { justifyContent: 'center', alignItems: 'center' }]}> 
          <Text className="text-gray-500 text-lg">Loading card...</Text>
        </View>
      </Animated.View>
    );
  }

  return (
    <Animated.View style={[styles.cardContainer, animatedStyle]}>
      <TouchableOpacity
        onPress={isAutoPlaying ? undefined : onFlip}
        activeOpacity={isAutoPlaying ? 1 : 0.8}
        className="items-center h-full w-full"
      >
        {/* Card takes full available height */}
        <View style={styles.card} className="relative">
          {/* Front Face - properly positioned with correct rotation */}
          <View 
            style={styles.frontFace}
            className={!showBack ? 'absolute top-0 left-0 w-full h-full' : 'hidden'}
          >
            {/* Hole punch effect at top */}
            <View className="absolute top-3 left-1/2 -ml-3 w-6 h-6 bg-gray-700 rounded-full z-10" />
            
            {/* Image container - 65% of card height with light gray background */}
            <View className="h-[65%] w-full items-center justify-center bg-gray-200">
              <Image 
                source={getLetterImage(card.front.text)} 
                className="w-4/5 h-4/5" 
                resizeMode="contain" 
              />
            </View>
            
            {/* Content container - 35% of card height with gold background */}
            <View className="h-[35%] w-full bg-[#E8B84D] px-6 pt-4 pb-6 justify-between">
              {/* Main word - uppercase and bold */}
              <View className="items-center">
                <Text className="text-3xl font-bold text-gray-900 tracking-wide" style={{ textTransform: 'uppercase' }}>
                  {card.front.text}
                </Text>
              </View>
              
              {/* Italic subtitle */}
              <View className="items-center">
                <Text className="text-xl italic text-gray-800">
                  {card.front.text}
                </Text>
              </View>
             
              {/* Sentence */}
              {card.front?.sentence && (
                <View className="items-center">
                  <Text className="text-base text-gray-900 text-center leading-5">
                    {card.front.sentence}
                  </Text>
                </View>
              )}
            </View>
          </View>

          {/* Back Face - properly positioned with correct rotation */}
          <View 
            style={styles.backFace}
            className={showBack ? 'absolute top-0 left-0 w-full h-full' : 'hidden'}
          >
            {/* Hole punch effect at top */}
            <View className="absolute top-3 left-1/2 -ml-3 w-6 h-6 bg-gray-700 rounded-full z-10" />
            
            {/* Image container - 65% of card height with light gray background */}
            <View className="h-[65%] w-full items-center justify-center bg-gray-200">
              <Image 
                source={getAnimalImage(card.back.text)} 
                className="w-4/5 h-4/5" 
                resizeMode="contain" 
              />
            </View>
            
            {/* Content container - 35% of card height with gold background */}
            <View className="h-[35%] w-full bg-[#E8B84D] px-6 pt-4 pb-6 justify-between">
              {/* Main word - uppercase and bold */}
              <View className="items-center">
                <Text className="text-3xl font-bold text-gray-900 tracking-wide" style={{ textTransform: 'uppercase' }}>
                  {card.back.text}
                </Text>
              </View>
              
              {/* Italic subtitle */}
              <View className="items-center">
                <Text className="text-xl italic text-gray-800">
                  {card.back.text}
                </Text>
              </View>
             
              {/* Sentence */}
              {card.back?.sentence && (
                <View className="items-center">
                  <Text className="text-base text-gray-900 text-center leading-5">
                    {card.back.sentence}
                  </Text>
                </View>
              )}
            </View>
          </View>
        </View>
      </TouchableOpacity>
    </Animated.View>
  );
};

const styles = StyleSheet.create({
  cardContainer: {
    width: 280,
    height: 420,
    justifyContent: 'center',
    alignItems: 'center',
    alignSelf: 'center',
  },
  card: {
    width: '100%',
    height: '100%',
    backgroundColor: '#fff',
    borderRadius: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.3,
    shadowRadius: 12,
    elevation: 12,
    overflow: 'hidden',
  },
  frontFace: {
    backfaceVisibility: 'hidden', // Hide the back of the card during flip
    width: '100%',
    height: '100%',
    transform: [{ rotateY: '0deg' }],
  },
  backFace: {
    backfaceVisibility: 'hidden', // Hide the back of the card during flip
    width: '100%',
    height: '100%',
    transform: [{ rotateY: '0deg' }], // Rotate back face 180 degrees initially so it shows correctly when card is flipped
  },
});

export default Animated3DCard;