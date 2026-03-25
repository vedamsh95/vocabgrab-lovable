/**
 * Standardizes difficulty/CEFR levels into human-readable text.
 */
export const getDifficultyText = (level: string | undefined): string => {
  if (!level) return 'Beginner';
  
  const normalized = level.trim().toUpperCase();
  
  const mapping: Record<string, string> = {
    'A1': 'Beginner/A1',
    'A2': 'Elementary/A2',
    'B1': 'Intermediate/B1',
    'B2': 'Upper Intermediate/B2',
    'C1': 'Advanced/C1',
    'C2': 'Mastery/C2',
  };

  return mapping[normalized] || normalized;
};
