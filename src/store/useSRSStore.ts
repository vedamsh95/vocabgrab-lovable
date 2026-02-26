import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export interface SRSVocabularyItem {
  id: string;
  word: string;
  translation: string;
  context?: string;
  exampleSentence?: string;
  sourceStoryId?: string;
  sourceSetId?: string;
  
  // SM-2 Algorithm fields
  easeFactor: number; // Default 2.5
  interval: number; // Days until next review
  repetitions: number; // Times correctly recalled
  nextReview: string; // ISO date
  lastReviewed?: string;
  
  // Status
  status: 'new' | 'learning' | 'review' | 'mastered';
  masteryScore: number; // 0-100
}

interface SRSState {
  // Vocabulary deck
  vocabulary: SRSVocabularyItem[];
  
  // Today's stats
  todayNewCards: number;
  todayReviewCards: number;
  lastStudyDate: string;
  
  // Settings
  dailyNewCardsLimit: number;
  dailyReviewLimit: number;
  
  // Actions
  addWord: (word: Omit<SRSVocabularyItem, 'id' | 'easeFactor' | 'interval' | 'repetitions' | 'nextReview' | 'status' | 'masteryScore'>) => void;
  addWordsFromStory: (words: Omit<SRSVocabularyItem, 'id' | 'easeFactor' | 'interval' | 'repetitions' | 'nextReview' | 'status' | 'masteryScore'>[]) => void;
  reviewWord: (wordId: string, quality: number) => void; // quality: 0-5 (0=blackout, 5=perfect)
  getWordsDueToday: () => SRSVocabularyItem[];
  getNewWords: (limit?: number) => SRSVocabularyItem[];
  getMasteredWords: () => SRSVocabularyItem[];
  getWordById: (id: string) => SRSVocabularyItem | undefined;
  deleteWord: (wordId: string) => void;
  resetProgress: () => void;
  
  // Settings
  setDailyLimits: (newCards: number, reviewCards: number) => void;
}

// SM-2 Algorithm implementation
const calculateNextReview = (
  quality: number, // 0-5
  repetitions: number,
  easeFactor: number,
  interval: number
): { interval: number; easeFactor: number; repetitions: number } => {
  // Quality: 0-2 = fail, 3-5 = pass
  if (quality < 3) {
    // Failed - reset
    return {
      interval: 1,
      easeFactor: Math.max(1.3, easeFactor - 0.2),
      repetitions: 0
    };
  }
  
  // Passed
  const newRepetitions = repetitions + 1;
  let newInterval: number;
  let newEaseFactor = easeFactor;
  
  if (newRepetitions === 1) {
    newInterval = 1;
  } else if (newRepetitions === 2) {
    newInterval = 6;
  } else {
    newInterval = Math.round(interval * easeFactor);
  }
  
  // Adjust ease factor based on quality
  newEaseFactor = easeFactor + (0.1 - (5 - quality) * (0.08 + (5 - quality) * 0.02));
  newEaseFactor = Math.max(1.3, newEaseFactor);
  
  return {
    interval: newInterval,
    easeFactor: newEaseFactor,
    repetitions: newRepetitions
  };
};

const generateId = () => Math.random().toString(36).substring(2, 15);

export const useSRSStore = create<SRSState>()(
  persist(
    (set, get) => ({
      vocabulary: [],
      todayNewCards: 0,
      todayReviewCards: 0,
      lastStudyDate: new Date().toDateString(),
      dailyNewCardsLimit: 20,
      dailyReviewLimit: 100,
      
      addWord: (word) => {
        const newWord: SRSVocabularyItem = {
          ...word,
          id: generateId(),
          easeFactor: 2.5,
          interval: 0,
          repetitions: 0,
          nextReview: new Date().toISOString(),
          status: 'new',
          masteryScore: 0
        };
        
        set((state) => ({
          vocabulary: [...state.vocabulary, newWord],
          todayNewCards: state.todayNewCards + 1
        }));
      },
      
      addWordsFromStory: (words) => {
        const state = get();
        
        // Check if we hit daily limit
        if (state.todayNewCards >= state.dailyNewCardsLimit) {
          console.warn('Daily new cards limit reached');
          return;
        }
        
        const newWords = words.map(word => ({
          ...word,
          id: generateId(),
          easeFactor: 2.5,
          interval: 0,
          repetitions: 0,
          nextReview: new Date().toISOString(),
          status: 'new' as const,
          masteryScore: 0
        }));
        
        set((state) => ({
          vocabulary: [...state.vocabulary, ...newWords],
          todayNewCards: state.todayNewCards + newWords.length
        }));
      },
      
      reviewWord: (wordId, quality) => {
        set((state) => {
          const word = state.vocabulary.find(w => w.id === wordId);
          if (!word) return state;
          
          const { interval, easeFactor, repetitions } = calculateNextReview(
            quality,
            word.repetitions,
            word.easeFactor,
            word.interval
          );
          
          const nextReview = new Date();
          nextReview.setDate(nextReview.getDate() + interval);
          
          // Calculate mastery score (0-100)
          const masteryScore = Math.min(100, Math.round((repetitions / 10) * 100));
          
          // Determine status
          let status: SRSVocabularyItem['status'] = 'learning';
          if (masteryScore >= 80 && repetitions >= 5) {
            status = 'mastered';
          } else if (repetitions > 0) {
            status = 'review';
          }
          
          return {
            vocabulary: state.vocabulary.map(w => 
              w.id === wordId 
                ? { 
                    ...w, 
                    easeFactor, 
                    interval, 
                    repetitions,
                    nextReview: nextReview.toISOString(),
                    lastReviewed: new Date().toISOString(),
                    status,
                    masteryScore
                  }
                : w
            ),
            todayReviewCards: state.todayReviewCards + 1
          };
        });
      },
      
      getWordsDueToday: () => {
        const today = new Date().toISOString();
        return get().vocabulary.filter(word => 
          word.status !== 'new' && 
          word.status !== 'mastered' &&
          word.nextReview <= today
        );
      },
      
      getNewWords: (limit) => {
        const state = get();
        const available = state.dailyNewCardsLimit - state.todayNewCards;
        const maxToGet = limit || available;
        
        return state.vocabulary
          .filter(word => word.status === 'new')
          .slice(0, Math.min(maxToGet, available));
      },
      
      getMasteredWords: () => {
        return get().vocabulary.filter(word => word.status === 'mastered');
      },
      
      getWordById: (id) => {
        return get().vocabulary.find(word => word.id === id);
      },
      
      deleteWord: (wordId) => {
        set((state) => ({
          vocabulary: state.vocabulary.filter(w => w.id !== wordId)
        }));
      },
      
      resetProgress: () => {
        set({
          vocabulary: [],
          todayNewCards: 0,
          todayReviewCards: 0,
          lastStudyDate: new Date().toDateString()
        });
      },
      
      setDailyLimits: (newCards, reviewCards) => {
        set({
          dailyNewCardsLimit: newCards,
          dailyReviewLimit: reviewCards
        });
      }
    }),
    {
      name: 'srs-storage',
      partialize: (state) => ({
        vocabulary: state.vocabulary,
        dailyNewCardsLimit: state.dailyNewCardsLimit,
        dailyReviewLimit: state.dailyReviewLimit
      })
    }
  )
);

// Helper hook to get study stats
export const useSRSStats = () => {
  const vocabulary = useSRSStore((state) => state.vocabulary);
  const todayNewCards = useSRSStore((state) => state.todayNewCards);
  const todayReviewCards = useSRSStore((state) => state.todayReviewCards);
  
  const lastStudyDate = useSRSStore((state) => state.lastStudyDate);
  
  // Reset daily counters if it's a new day
  if (new Date().toDateString() !== lastStudyDate) {
    useSRSStore.setState({
      todayNewCards: 0,
      todayReviewCards: 0,
      lastStudyDate: new Date().toDateString()
    });
  }
  
  const dueToday = vocabulary.filter(word => {
    if (word.status === 'new' || word.status === 'mastered') return false;
    return new Date(word.nextReview) <= new Date();
  });
  
  const newCount = vocabulary.filter(w => w.status === 'new').length;
  const learningCount = vocabulary.filter(w => w.status === 'learning').length;
  const reviewCount = vocabulary.filter(w => w.status === 'review').length;
  const masteredCount = vocabulary.filter(w => w.status === 'mastered').length;
  
  return {
    dueToday: dueToday.length,
    newCount,
    learningCount,
    reviewCount,
    masteredCount,
    totalWords: vocabulary.length,
    todayNewCards,
    todayReviewCards
  };
};
