import { LinearGradient } from 'expo-linear-gradient';
import { useLocalSearchParams } from 'expo-router';
import { useEffect, useState } from 'react';
import { Text, TouchableOpacity, View } from 'react-native';
import Animated3DCard from '../components/Animated3DCard';
import { resolveAnimalImage } from '../data/cards';
import { loadToddlerCards } from '../data/loadToddlers';
import { TODDLER_CATEGORIES, ToddlerCard } from '../types/toddlerTypes';

export default function ToddlerStatic3DPage() {
  const { categoryId } = useLocalSearchParams<{ categoryId: string }>();
  const [currentCardIndex, setCurrentCardIndex] = useState(0);
  const [showBack, setShowBack] = useState(false);
  const [loadedCards, setLoadedCards] = useState<ToddlerCard[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  // Load cards on mount
  useEffect(() => {
    if (categoryId) {
      loadToddlerCards(categoryId as any)
        .then(setLoadedCards)
        .catch(() => setLoadedCards([]))
        .finally(() => setIsLoading(false));
    }
  }, [categoryId]);

  const currentCard = loadedCards[currentCardIndex] || {
    id: 1,
    front: { text: 'A', sentence: 'A is for Apple' },
    back: { text: 'Apple', sentence: 'This is an apple' },
    category: 'animals-letters' as const
  };

  const handleFlip = () => {
    setShowBack(!showBack);
  };

  // Simple render functions for the static card
  const renderWordText = (text: string, isHighlighted: boolean) => {
    return (
      <Text className={`font-semibold text-gray-800 text-center text-5xl font-comic my-2`}>
        {text}
      </Text>
    );
  };

  const renderSentenceText = (text: string, isHighlighted: boolean) => {
    return (
      <Text className={`font-semibold text-gray-800 text-center text-3xl font-comic my-2`}>
        {text}
      </Text>
    );
  };

  // Mock functions for the static card
  const playAudioWithHighlight = async (audioType: 'word' | 'sentence' | 'animal' | 'animal_sentence', text: string, cardId: number) => {
    console.log(`Playing audio: ${audioType} for text: ${text}`);
  };

  // Function to get letter images from online source
  const getLetterImage = (letter: string) => {
    return { uri: `https://dummyimage.com/600x600/FFD700/000000&text=${encodeURIComponent(letter.toUpperCase())}` };
  };

  // Function to get animal images from local assets
  const getAnimalImage = (animalName: string) => {
    return resolveAnimalImage(animalName);
  };

  const category = TODDLER_CATEGORIES.find(cat => cat.id === categoryId) || TODDLER_CATEGORIES[0];

  if (isLoading) {
    return (
      <LinearGradient colors={category.gradient} className="flex-1 justify-center items-center">
        <Text className="text-white text-lg">Loading cards...</Text>
      </LinearGradient>
    );
  }

  return (
    <LinearGradient colors={category.gradient} className="flex-1">
      <View className="pt-16 px-5 pb-5 flex-row items-center justify-between">
        <TouchableOpacity onPress={() => window.history.back()} className="py-2 px-3 bg-white/20 rounded-full">
          <Text className="text-base text-white font-semibold">← Back</Text>
        </TouchableOpacity>
        <View className="items-center flex-1">
          <Text className="text-2xl mb-1">{category.icon}</Text>
          <Text className="text-lg font-semibold text-white font-comic">{category.name}</Text>
        </View>
        <View className="w-12"></View> {/* Spacer for alignment */}
      </View>

      <View className="flex-1 justify-center px-5 mb-5">
        <Animated3DCard
          card={currentCard}
          showBack={showBack}
          onFlip={handleFlip}
          renderWordText={renderWordText}
          renderSentenceText={renderSentenceText}
          getLetterImage={getLetterImage}
          getAnimalImage={getAnimalImage}
          categoryId={categoryId || 'animals-letters'}
          playAudioWithHighlight={playAudioWithHighlight}
        />
      </View>

      <View className="flex-row justify-center px-5 pb-10">
        <TouchableOpacity
          onPress={() => setCurrentCardIndex(Math.max(0, currentCardIndex - 1))}
          className="py-3 px-5 bg-white/20 rounded-full min-w-[100px] items-center mr-3"
          disabled={currentCardIndex === 0}
        >
          <Text className={`text-base font-semibold ${currentCardIndex === 0 ? 'text-white/50' : 'text-white'}`}>← Prev</Text>
        </TouchableOpacity>

        <TouchableOpacity
          onPress={handleFlip}
          className="py-3 px-5 bg-blue-500 rounded-full min-w-[100px] items-center mx-3"
        >
          <Text className="text-base text-white font-semibold">🔄 Flip</Text>
        </TouchableOpacity>

        <TouchableOpacity
          onPress={() => setCurrentCardIndex(Math.min(loadedCards.length - 1, currentCardIndex + 1))}
          className="py-3 px-5 bg-white/20 rounded-full min-w-[100px] items-center ml-3"
          disabled={currentCardIndex === loadedCards.length - 1}
        >
          <Text className={`text-base font-semibold ${currentCardIndex === loadedCards.length - 1 ? 'text-white/50' : 'text-white'}`}>Next →</Text>
        </TouchableOpacity>
      </View>
    </LinearGradient>
  );
}