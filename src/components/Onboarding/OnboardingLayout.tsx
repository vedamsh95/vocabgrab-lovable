import React, { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { supabase } from '../../lib/auth';

import OnboardingCanvas from './OnboardingCanvas';
import type { OnboardingData } from './types';
import LangIDCard from './LangIDCard';

// Steps (Reordered)
import StepIdentity from './Steps/StepIdentity'; // Step 0: Name First
import StepPortal from './Steps/StepPortal';     // Step 1: Language
import StepChronology from './Steps/StepChronology'; // Step 2: DOB
import StepDrive from './Steps/StepDrive';       // Step 3: Motivation
import StepRitual from './Steps/StepRitual';     // Step 4: Time
import StepSuccess from './Steps/StepSuccess';     // Step 5: Success

const OnboardingLayout: React.FC = () => {
    const [currentStep, setCurrentStep] = useState(0);
    const [isSaving, setIsSaving] = useState(false);
    const navigate = useNavigate();
    const [data, setData] = useState<OnboardingData>({
        nativeLanguage: 'English',
        targetLanguage: 'German',
        birthDate: '',
        name: '',
        motivation: 'Travel',
        timeCommitment: '15min'
    });

    const updateData = (updates: Partial<OnboardingData>) => {
        setData(prev => ({ ...prev, ...updates }));
    };

    const nextStep = () => {
        if (currentStep < 5) {
            setCurrentStep(prev => prev + 1);
        }
    };

    const prevStep = () => {
        if (currentStep > 0) setCurrentStep(prev => prev - 1);
    };

    const handleComplete = async (redirectPath: string) => {
        setIsSaving(true);
        console.log("Saving Profile...", data);

        try {
            const { data: { session } } = await supabase.auth.getSession();
            if (!session?.user) {
                throw new Error("No authenticated user");
            }

            // Upsert profile with onboarding_completed = true
            const { error } = await supabase
                .from('profiles')
                .upsert({
                    id: session.user.id,
                    native_language: data.nativeLanguage,
                    target_language: data.targetLanguage,
                    birth_date: data.birthDate || null,
                    motivation: data.motivation,
                    time_commitment: data.timeCommitment,
                    level: 'beginner',
                    preferences: {},
                    onboarding_completed: true,
                    email_verified: session.user.email_confirmed_at != null,
                    updated_at: new Date().toISOString()
                });

            if (error) {
                console.error("Failed to save profile:", error);
                throw error;
            }

            // Update user metadata for instant access (Performance Fix)
            const { error: metadataError } = await supabase.auth.updateUser({
                data: {
                    name: data.name,
                    onboarding_completed: true
                }
            });

            if (metadataError) {
                console.error("Failed to update user metadata:", metadataError);
                // Non-blocking error, profile is what matters for persistence
            }

            // Force token refresh so ProtectedRoute sees the new metadata
            await supabase.auth.refreshSession();

            console.log("Profile Saved Successfully");
            // Hard reload to ensure ProtectedRoute picks up the new status
            window.location.href = redirectPath;
        } catch (err) {
            console.error("Failed to save profile", err);
            // Even on error, try to go to dashboard
            navigate('/dashboard');
        } finally {
            setIsSaving(false);
        }
    };

    // Render Success Step Full Screen
    if (currentStep === 5) {
        return (
            <AnimatePresence mode="wait">
                <motion.div
                    key="success"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    className="relative w-full h-screen bg-[#0a0a0a] overflow-hidden"
                >
                    <StepSuccess
                        data={data}
                        onStartJourney={() => handleComplete('/dashboard')}
                        onOpenGuide={() => handleComplete('/guide?onboarding=true')}
                        isSaving={isSaving}
                    />
                </motion.div>
            </AnimatePresence>
        );
    }

    return (
        <div className="relative w-full h-screen bg-[#0a0a0a] overflow-hidden text-text-primary font-sans">

            {/* Background Gradient */}
            <div className="absolute inset-0 bg-gradient-to-br from-[#0a0a0a] via-[#111111] to-[#1a1a1a] -z-20"></div>

            {/* Main Grid Layout */}
            <div className="grid grid-cols-12 h-screen w-full relative z-10">

                {/* Column 1: Input Area (4 cols) */}
                <div className="col-span-12 lg:col-span-4 h-full relative flex flex-col justify-center p-8 lg:p-12 z-20">
                    <div className="mb-8 pl-4">
                        <div className="text-xs font-mono opacity-40 uppercase tracking-widest mb-2">Step {currentStep + 1} / 5</div>
                        <div className="h-1 w-full bg-white/5 rounded-full overflow-hidden">
                            <motion.div
                                className="h-full bg-primary"
                                initial={{ width: 0 }}
                                animate={{ width: `${((currentStep + 1) / 5) * 100}%` }}
                            />
                        </div>
                    </div>

                    <AnimatePresence mode="wait">
                        <motion.div
                            key={currentStep}
                            initial={{ opacity: 0, x: -20 }}
                            animate={{ opacity: 1, x: 0 }}
                            exit={{ opacity: 0, x: 20 }}
                            transition={{ duration: 0.4 }}
                            className="w-full"
                        >
                            {currentStep === 0 && <StepIdentity data={data} updateData={updateData} />}
                            {currentStep === 1 && <StepPortal data={data} updateData={updateData} />}
                            {currentStep === 2 && <StepChronology data={data} updateData={updateData} />}
                            {currentStep === 3 && <StepDrive data={data} updateData={updateData} />}
                            {currentStep === 4 && <StepRitual data={data} updateData={updateData} />}
                        </motion.div>
                    </AnimatePresence>

                    {/* Navigation Controls */}
                    <div className="mt-12 flex gap-4 pl-4">
                        {currentStep > 0 && (
                            <button
                                onClick={prevStep}
                                disabled={isSaving}
                                className="px-6 py-3 rounded-xl border border-white/10 hover:bg-white/5 transition-colors text-sm font-bold uppercase tracking-wide disabled:opacity-50"
                            >
                                Back
                            </button>
                        )}
                        {currentStep < 4 && (
                            <button
                                onClick={nextStep}
                                className="flex-1 px-8 py-3 rounded-xl bg-primary text-white font-bold uppercase tracking-wide hover:brightness-110 transition-all shadow-lg shadow-primary/20"
                            >
                                Continue
                            </button>
                        )}
                        {currentStep === 4 && (
                            <button
                                onClick={nextStep}
                                disabled={isSaving}
                                className="flex-1 px-8 py-3 rounded-xl bg-emerald-500 text-white font-bold uppercase tracking-wide hover:brightness-110 transition-all shadow-lg shadow-emerald-500/20 disabled:opacity-50 flex items-center justify-center gap-2"
                            >
                                Complete Verification
                            </button>
                        )}
                    </div>
                </div>

                {/* Column 2: 3D Visualization (4 cols) */}
                <div className="col-span-12 lg:col-span-4 h-full relative hidden lg:block">
                    <div className="absolute inset-0 flex items-center justify-center">
                        <div className="w-full h-full max-h-[80vh] relative">
                            <OnboardingCanvas step={currentStep} data={data} />
                        </div>
                    </div>
                    {/* Overlay Vignette */}
                    <div className="absolute inset-x-0 bottom-0 h-32 bg-gradient-to-t from-[#0a0a0a] to-transparent pointer-events-none"></div>
                </div>

                {/* Column 3: Live LangID (4 cols) */}
                <div className="col-span-12 lg:col-span-4 h-full relative hidden lg:flex items-center justify-center p-12 bg-gradient-to-l from-[#0f0f0f] to-transparent">
                    <div className="w-full max-w-md">
                        <div className="mb-6 text-center opacity-40 font-mono text-xs uppercase tracking-[0.2em]">Realtime Identity Preview</div>
                        <LangIDCard data={data} className="w-full" />

                        <div className="mt-8 text-center space-y-2">
                            <div className="text-[10px] text-emerald-500/50 uppercase tracking-widest font-mono">Secure Connection Established</div>
                            <div className="flex justify-center gap-1">
                                <div className="w-1 h-1 bg-emerald-500 rounded-full animate-ping"></div>
                                <div className="w-1 h-1 bg-emerald-500 rounded-full animate-ping delay-75"></div>
                                <div className="w-1 h-1 bg-emerald-500 rounded-full animate-ping delay-150"></div>
                            </div>
                        </div>
                    </div>
                </div>

            </div>
        </div>
    );
};

export default OnboardingLayout;
