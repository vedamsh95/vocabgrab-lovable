export interface OnboardingData {
    nativeLanguage: string;
    targetLanguage: string;
    birthDate: string;
    name: string;
    motivation: 'Travel' | 'Career' | 'Culture' | 'Love' | 'Other' | string;
    timeCommitment: string;
}

export interface StepProps {
    data: OnboardingData;
    updateData: (updates: Partial<OnboardingData>) => void;
    onNext?: () => void;
}
