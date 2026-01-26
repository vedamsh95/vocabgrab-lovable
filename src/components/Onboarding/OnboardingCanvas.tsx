import React, { Suspense } from 'react';
import { Canvas } from '@react-three/fiber';
import { Float } from '@react-three/drei';
import type { OnboardingData } from './types';

// Totems
// Totems
import { TotemTranslation } from './3D/TotemTranslation'; // Step 1: Portal Replacement
import { TotemCalendar } from './3D/TotemCalendar'; // Step 2: Chronology
import { TotemIdentity } from './3D/TotemIdentity';
import { TotemDrive } from './3D/TotemDrive';
import { TotemRitual } from './3D/TotemRitual';

interface OnboardingCanvasProps {
    step: number;
    data: OnboardingData;
}

const OnboardingCanvas: React.FC<OnboardingCanvasProps> = ({ step, data }) => {
    return (
        <div className="w-full h-full absolute inset-0">
            <Canvas camera={{ position: [0, 0, 6], fov: 45 }}>
                <ambientLight intensity={0.7} />
                <pointLight position={[10, 10, 10]} intensity={1.5} />
                {/* <Environment preset="city" /> DISABLED due to CSP. Using standard lights. */}
                <Suspense fallback={null}>

                    <Float speed={2} rotationIntensity={0.2} floatIntensity={0.5}>
                        <group scale={[0.8, 0.8, 0.8]}>
                            {step === 0 && <TotemIdentity />}  {/* Step 0: Name */}
                            {step === 1 && <TotemTranslation nativeLang={data.nativeLanguage} targetLang={data.targetLanguage} />}    {/* Step 1: Language */}
                            {step === 2 && <TotemCalendar />} {/* Step 2: DOB - Updated to Calendar */}
                            {step === 3 && <TotemDrive />}      {/* Step 3: Motivation */}
                            {step === 4 && <TotemRitual />}     {/* Step 4: Time */}
                        </group>
                    </Float>
                </Suspense>
            </Canvas>
        </div>
    );
};

export default OnboardingCanvas;
