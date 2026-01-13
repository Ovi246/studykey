import React from 'react';
import { Image, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { State, TapGestureHandler } from 'react-native-gesture-handler';
import Animated, {
    useAnimatedStyle,
    useSharedValue,
    withSpring,
} from 'react-native-reanimated';
import { ToddlerCard } from '../types/toddlerTypes';

interface FlyingCardProps {
  card: ToddlerCard;
  showBack: boolean;
  onFlip: () => void;
  isAutoPlaying?: boolean;
  onSpeakText?: (text: string) => void;
  isPlayingAudio?: boolean;
  highlightedText?: string;
  renderWordText: (text: string, isHighlighted: boolean) => React.ReactNode;
  renderSentenceText: (text: string, isHighlighted: boolean) => React.ReactNode;
  getLetterImage: (letter: string) => { uri: string };
  getAnimalImage: (animalName: string) => any;
  categoryId: string;
  playAudioWithHighlight: (audioType: 'word' | 'sentence' | 'animal' | 'animal_sentence', text: string, cardId: number) => Promise<void>;
}

const FlyingCard: React.FC<FlyingCardProps> = ({
  card,
  showBack,
  onFlip,
  isAutoPlaying = false,
  onSpeakText,
  isPlayingAudio = false,
  highlightedText = '',
  renderWordText,
  renderSentenceText,
  getLetterImage,
  getAnimalImage,
  categoryId,
  playAudioWithHighlight
}) => {
  // Animation progress value
  const progress = useSharedValue(0);

  // Animation for the flying card effect
  const animatedStyle = useAnimatedStyle(() => {
    // Interpolate values based on progress
    const translateX = progress.value * 400; // From -400 to 0
    const rotateY = 180 * (1 - progress.value); // From 180deg to 0deg (back to front)
    const rotateZ = -15 * (1 - progress.value); // From -15deg to 0deg (initial tilt)
    const opacity = progress.value;
    const scale = 1.0;
    
    return {
      transform: [
        { perspective: 1200 }, // 3D perspective - must be first
        { translateX: -400 + translateX }, // From -400 to 0
        { rotateY: `${rotateY}deg` },
        { rotateZ: `${rotateZ}deg` },
        { scale: scale },
      ],
      opacity: opacity,
    };
  });

  // Trigger the animation when component mounts or card changes
  React.useEffect(() => {
    // Reset animation and re-run when card changes
    progress.value = 0; // Reset to initial state
    
    // Animate the progress from 0 to 1 with spring
    progress.value = withSpring(1, {
      damping: 12,
      stiffness: 90,
    });
  }, [card]);

  const handleDoubleTap = (event: any) => {
    if (event.nativeEvent.state === State.ACTIVE && !isAutoPlaying) {
      onFlip();
    }
  };

  return (
    <Animated.View style={[styles.cardContainer, animatedStyle]}>
      <TapGestureHandler numberOfTaps={2} onHandlerStateChange={handleDoubleTap}>
        <TouchableOpacity
          onPress={isAutoPlaying ? undefined : onFlip}
          activeOpacity={isAutoPlaying ? 1 : 0.8}
          className="items-center h-full w-full"
        >
          {/* Card takes full available height */}
          <View className="bg-[#ffc842] rounded-2xl w-full h-full shadow-lg overflow-hidden relative">
            {/* Front Face */}
            <View 
              style={styles.frontFace}
              className="absolute top-0 left-0 w-full h-full"
            >
              {/* Image container - 60% of card height */}
              <View className="h-3/5 w-full items-center justify-center">
                <Image 
                  source={getLetterImage(card.front.text)} 
                  className="w-full h-full" 
                  resizeMode="contain" 
                />
              </View>
              
              {/* Content container - 40% of card height */}
              <View className="h-2/5 w-full flex-col justify-around">
                <View className="justify-center items-center">
                  <View className="bg-[#ffd886] w-full py-2">
                    {renderWordText(
                      card.front.text, 
                      highlightedText === card.front.text
                    )}
                  </View>
                </View>
               
                {card.front.sentence && (
                  <View className="mb-3 p-3 items-center">
                    {renderSentenceText(
                      card.front.sentence, 
                      highlightedText === card.front.sentence
                    )}
                  </View>
                )}

                {!isAutoPlaying && (
                  <View className="flex-row flex-wrap justify-center gap-2">
                    <TouchableOpacity
                      onPress={() => playAudioWithHighlight('word', card.front.text, card.id)}
                      className="bg-orange-500 rounded-full py-2 px-3"
                      disabled={isPlayingAudio}
                    >
                      <Text className="text-xs text-white font-bold text-center">🔊 Say</Text>
                    </TouchableOpacity>
                    {card.front.sentence && (
                      <TouchableOpacity
                        onPress={() => playAudioWithHighlight('sentence', card.front.sentence!, card.id)}
                        className="bg-orange-500 rounded-full py-2 px-3"
                        disabled={isPlayingAudio}
                      >
                        <Text className="text-xs text-white font-bold text-center">🗣️ Sentence</Text>
                      </TouchableOpacity>
                    )}
                  </View>
                )}

                <Text className="text-xs text-gray-400 text-center italic mt-2">
                  {isAutoPlaying ? 'Auto Play Active 🎥' : 'Double tap or tap card to see answer'}
                </Text>
              </View>
            </View>

            {/* Back Face */}
            <View 
              style={styles.backFace}
              className="absolute top-0 left-0 w-full h-full"
            >
              {/* Image container - 60% of card height */}
              <View className="h-3/5 w-full items-center justify-center">
                <Image 
                  source={getAnimalImage(card.back.text)} 
                  className="w-full h-full" 
                  resizeMode="contain" 
                />
              </View>
              
              {/* Content container - 40% of card height */}
              <View className="h-2/5 w-full  flex-col justify-around">
                <View className="justify-center items-center">
                  <View className="bg-[#ffd886] w-full py-2">
                    {renderWordText(
                      card.back.text, 
                      highlightedText === card.back.text
                    )}
                  </View>
                </View>
               
                {card.back.sentence && (
                  <View className="mb-3 p-3 items-center">
                    {renderSentenceText(
                      card.back.sentence, 
                      highlightedText === card.back.sentence
                    )}
                  </View>
                )}

                {!isAutoPlaying && (
                  <View className="flex-row flex-wrap justify-center gap-2">
                    <TouchableOpacity
                      onPress={() => {
                        // For animals-letters category, use 'animal' audio type for back side
                        const audioType = categoryId === 'animals-letters' ? 'animal' : 'word';
                        playAudioWithHighlight(audioType as any, card.back.text, card.id);
                      }}
                      className="bg-orange-500 rounded-full py-2 px-3"
                      disabled={isPlayingAudio}
                    >
                      <Text className="text-xs text-white font-bold text-center">🔊 Say</Text>
                    </TouchableOpacity>
                    {card.back.sentence && (
                      <TouchableOpacity
                        onPress={() => {
                          // For animals-letters category, use 'animal_sentence' audio type for back side sentences
                          const sentenceAudioType = categoryId === 'animals-letters' ? 'animal_sentence' : 'sentence';
                          playAudioWithHighlight(sentenceAudioType as any, card.back.sentence!, card.id);
                        }}
                        className="bg-orange-500 rounded-full py-2 px-3"
                        disabled={isPlayingAudio}
                      >
                        <Text className="text-xs text-white font-bold text-center">🗣️ Sentence</Text>
                      </TouchableOpacity>
                    )}
                  </View>
                )}
              </View>
            </View>
          </View>
        </TouchableOpacity>
      </TapGestureHandler>
    </Animated.View>
  );
};

const styles = StyleSheet.create({
  cardContainer: {
    width: '100%',
    height: '100%',
    justifyContent: 'center',
    alignItems: 'center',
  },
  frontFace: {
    backfaceVisibility: 'hidden', // Hide the back of the card during flip
  },
  backFace: {
    backfaceVisibility: 'hidden', // Hide the back of the card during flip
    transform: [{ rotateY: '180deg' }], // Rotate back face 180 degrees initially
  },
});

export default FlyingCard;