import AsyncStorage from '@react-native-async-storage/async-storage';

// Tracing progress type
export interface CardTracingProgress {
  cardId: number;
  letter: string;
  uppercaseComplete: boolean;
  lowercaseComplete: boolean;
  uppercaseProgress: number; // 0-100
  lowercaseProgress: number; // 0-100
  completedAt?: string; // ISO date string
}

export interface CategoryTracingProgress {
  categoryId: string;
  cards: Record<number, CardTracingProgress>;
  totalCards: number;
  completedCards: number;
}

// Progress tracking utility functions
export const ProgressTracker = {
  // Save progress for a specific category
  saveProgress: async (categoryId: string, index: number): Promise<void> => {
    try {
      const progressKey = `toddler_progress_${categoryId}`;
      await AsyncStorage.setItem(progressKey, index.toString());
      console.log(`💾 Saved progress for ${categoryId}: card ${index + 1}`);
    } catch (error) {
      console.error('Error saving progress:', error);
    }
  },

  // Load progress for a specific category
  loadProgress: async (categoryId: string): Promise<number | null> => {
    try {
      const progressKey = `toddler_progress_${categoryId}`;
      const savedProgress = await AsyncStorage.getItem(progressKey);
      return savedProgress ? parseInt(savedProgress, 10) : null;
    } catch (error) {
      console.error('Error loading progress:', error);
      return null;
    }
  },

  // Clear progress for a specific category
  clearProgress: async (categoryId: string): Promise<void> => {
    try {
      const progressKey = `toddler_progress_${categoryId}`;
      await AsyncStorage.removeItem(progressKey);
      console.log(`🧹 Cleared progress for ${categoryId}`);
    } catch (error) {
      console.error('Error clearing progress:', error);
    }
  },

  // Clear all toddler progress
  clearAllProgress: async (): Promise<void> => {
    try {
      const keys = await AsyncStorage.getAllKeys();
      const progressKeys = keys.filter(key => key.startsWith('toddler_progress_'));
      if (progressKeys.length > 0) {
        await AsyncStorage.multiRemove(progressKeys);
        console.log(`🧹 Cleared all toddler progress (${progressKeys.length} categories)`);
      }
    } catch (error) {
      console.error('Error clearing all progress:', error);
    }
  },

  // Get progress summary for all categories
  getAllProgress: async (): Promise<Record<string, number | null>> => {
    try {
      const keys = await AsyncStorage.getAllKeys();
      const progressKeys = keys.filter(key => key.startsWith('toddler_progress_'));
      const progress: Record<string, number | null> = {};
      
      for (const key of progressKeys) {
        const categoryId = key.replace('toddler_progress_', '');
        const savedProgress = await AsyncStorage.getItem(key);
        progress[categoryId] = savedProgress ? parseInt(savedProgress, 10) : null;
      }
      
      return progress;
    } catch (error) {
      console.error('Error getting all progress:', error);
      return {};
    }
  },

  // ============ TRACING PROGRESS TRACKING ============

  // Save tracing progress for a specific card
  saveTracingProgress: async (
    categoryId: string,
    cardId: number,
    letter: string,
    uppercaseComplete: boolean,
    lowercaseComplete: boolean,
    uppercaseProgress: number = 0,
    lowercaseProgress: number = 0
  ): Promise<void> => {
    try {
      const tracingKey = `tracing_${categoryId}`;
      const existingData = await AsyncStorage.getItem(tracingKey);
      const tracingData: CategoryTracingProgress = existingData 
        ? JSON.parse(existingData) 
        : { categoryId, cards: {}, totalCards: 0, completedCards: 0 };
      
      const cardProgress: CardTracingProgress = {
        cardId,
        letter,
        uppercaseComplete,
        lowercaseComplete,
        uppercaseProgress,
        lowercaseProgress,
        completedAt: (uppercaseComplete && lowercaseComplete) ? new Date().toISOString() : undefined,
      };
      
      tracingData.cards[cardId] = cardProgress;
      
      // Update completed count
      tracingData.completedCards = Object.values(tracingData.cards)
        .filter(c => c.uppercaseComplete && c.lowercaseComplete).length;
      
      await AsyncStorage.setItem(tracingKey, JSON.stringify(tracingData));
      console.log(`✏️ Saved tracing progress for ${categoryId} card ${cardId}: U=${uppercaseComplete}, L=${lowercaseComplete}`);
    } catch (error) {
      console.error('Error saving tracing progress:', error);
    }
  },

  // Load tracing progress for a specific category
  loadTracingProgress: async (categoryId: string): Promise<CategoryTracingProgress | null> => {
    try {
      const tracingKey = `tracing_${categoryId}`;
      const data = await AsyncStorage.getItem(tracingKey);
      return data ? JSON.parse(data) : null;
    } catch (error) {
      console.error('Error loading tracing progress:', error);
      return null;
    }
  },

  // Get tracing progress for a specific card
  getCardTracingProgress: async (
    categoryId: string,
    cardId: number
  ): Promise<CardTracingProgress | null> => {
    try {
      const tracingData = await ProgressTracker.loadTracingProgress(categoryId);
      return tracingData?.cards[cardId] || null;
    } catch (error) {
      console.error('Error getting card tracing progress:', error);
      return null;
    }
  },

  // Check if a card's tracing is complete
  isCardTracingComplete: async (categoryId: string, cardId: number): Promise<boolean> => {
    try {
      const cardProgress = await ProgressTracker.getCardTracingProgress(categoryId, cardId);
      return cardProgress ? (cardProgress.uppercaseComplete && cardProgress.lowercaseComplete) : false;
    } catch (error) {
      console.error('Error checking card tracing status:', error);
      return false;
    }
  },

  // Get summary of tracing progress for a category
  getTracingSummary: async (categoryId: string, totalCards: number): Promise<{
    completedCards: number;
    totalCards: number;
    percentComplete: number;
    cardStatuses: Record<number, { uppercase: boolean; lowercase: boolean; complete: boolean }>;
  }> => {
    try {
      const tracingData = await ProgressTracker.loadTracingProgress(categoryId);
      const cardStatuses: Record<number, { uppercase: boolean; lowercase: boolean; complete: boolean }> = {};
      
      if (tracingData) {
        for (const [id, card] of Object.entries(tracingData.cards)) {
          cardStatuses[parseInt(id)] = {
            uppercase: card.uppercaseComplete,
            lowercase: card.lowercaseComplete,
            complete: card.uppercaseComplete && card.lowercaseComplete,
          };
        }
      }
      
      const completedCards = Object.values(cardStatuses).filter(s => s.complete).length;
      
      return {
        completedCards,
        totalCards,
        percentComplete: totalCards > 0 ? Math.round((completedCards / totalCards) * 100) : 0,
        cardStatuses,
      };
    } catch (error) {
      console.error('Error getting tracing summary:', error);
      return { completedCards: 0, totalCards, percentComplete: 0, cardStatuses: {} };
    }
  },

  // Clear tracing progress for a category
  clearTracingProgress: async (categoryId: string): Promise<void> => {
    try {
      const tracingKey = `tracing_${categoryId}`;
      await AsyncStorage.removeItem(tracingKey);
      console.log(`🧹 Cleared tracing progress for ${categoryId}`);
    } catch (error) {
      console.error('Error clearing tracing progress:', error);
    }
  },

  // Clear all tracing progress
  clearAllTracingProgress: async (): Promise<void> => {
    try {
      const keys = await AsyncStorage.getAllKeys();
      const tracingKeys = keys.filter(key => key.startsWith('tracing_'));
      if (tracingKeys.length > 0) {
        await AsyncStorage.multiRemove(tracingKeys);
        console.log(`🧹 Cleared all tracing progress (${tracingKeys.length} categories)`);
      }
    } catch (error) {
      console.error('Error clearing all tracing progress:', error);
    }
  },
};