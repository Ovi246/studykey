import React from 'react';
import { Image, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { ToddlerCard } from '../types/toddlerTypes';

interface Static3DCardProps {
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

const Static3DCard: React.FC<Static3DCardProps> = ({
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
  return (
    <View style={styles.cardContainer}>
      <TouchableOpacity
        onPress={isAutoPlaying ? undefined : onFlip}
        activeOpacity={isAutoPlaying ? 1 : 0.8}
        className="items-center h-full w-full"
      >
        {/* Card takes full available height */}
        <View style={styles.card} className="relative">
          {/* Front Face */}
          <View 
            style={styles.frontFace}
            className={!showBack ? 'absolute top-0 left-0 w-full h-full' : 'hidden'}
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
                {isAutoPlaying ? 'Auto Play Active 🎥' : 'Tap card to see answer'}
              </Text>
              
              {/* Test button for testing */}
              <TouchableOpacity
                onPress={onFlip}
                className="mt-2 bg-blue-500 rounded-full py-1.5 px-3"
              >
                <Text className="text-xs text-white font-bold text-center">🔄 Flip Card</Text>
              </TouchableOpacity>
            </View>
          </View>

          {/* Back Face */}
          <View 
            style={styles.backFace}
            className={showBack ? 'absolute top-0 left-0 w-full h-full' : 'hidden'}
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
    </View>
  );
};

const styles = StyleSheet.create({
  cardContainer: {
    width: '100%',
    height: '100%',
    justifyContent: 'center',
    alignItems: 'center',
  },
  card: {
    width: 300,
    height: 400,
    backgroundColor: '#ffc842',
    borderRadius: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.3,
    shadowRadius: 12,
    elevation: 12,
    overflow: 'hidden',
    transform: [
      { perspective: 1200 }, // Sets the 3D 'depth' - must be first
      { translateX: -50 },    // Moves it left/right in 3D space
      { rotateY: '70deg' },   // The heavy side-flip (The "Flip" look)
      { rotateZ: '-15deg' },  // The "flying" lean (Diagonal tilt)
      { rotateX: '10deg' },   // Tilts the top away from the user
    ],
  },
  frontFace: {
    backfaceVisibility: 'hidden', // Hide the back of the card during flip
    width: '100%',
    height: '100%',
  },
  backFace: {
    backfaceVisibility: 'hidden', // Hide the back of the card during flip
    width: '100%',
    height: '100%',
    transform: [{ rotateY: '180deg' }], // Rotate back face 180 degrees initially
  },
});

export default Static3DCard;