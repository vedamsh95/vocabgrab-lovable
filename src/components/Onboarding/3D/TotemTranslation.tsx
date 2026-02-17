import React, { useRef, useState } from 'react';
import { useFrame } from '@react-three/fiber';
import { Text, RoundedBox } from '@react-three/drei';
import { Group } from 'three';
import { BRAND_COLORS } from '../../../lib/brandColors';
import { useSpring, animated } from '@react-spring/three';

interface TotemTranslationProps {
    nativeLang: string;
    targetLang: string;
}

export const TotemTranslation: React.FC<TotemTranslationProps> = ({ nativeLang, targetLang }) => {
    const groupRef = useRef<Group>(null);
    const [flipped, setFlipped] = useState(false);

    // Welcome Sentences
    const messages: Record<string, string> = {
        'English': "Welcome to the Journey",
        'German': "Willkommen auf der Reise",
        'Japanese': "旅へようこそ",
        'Spanish': "Bienvenido al Viaje",
        'French': "Bienvenue dans le Voyage",
        'Korean': "여행에 오신 것을 환영합니다"
    };

    useFrame((state) => {
        if (groupRef.current) {
            // Gentle float
            groupRef.current.position.y = Math.sin(state.clock.getElapsedTime()) * 0.1;
            // Slow rotation if not interacting? Or maybe just static to read text
            // groupRef.current.rotation.y = Math.sin(state.clock.getElapsedTime() * 0.5) * 0.1;
        }
    });

    // Spring animation for flip
    const { rotation } = useSpring({
        rotation: flipped ? [0, Math.PI, 0] : [0, 0, 0],
        config: { mass: 5, tension: 500, friction: 80 }
    });

    // Auto-flip every few seconds to show translation
    useFrame((state) => {
        const time = state.clock.getElapsedTime();
        if (Math.floor(time / 3) % 2 === 0) {
            setFlipped(false);
        } else {
            setFlipped(true);
        }
    });

    return (
        <group ref={groupRef}>
            <animated.group rotation={rotation as any}>
                {/* Front Side (Native) */}
                <group position={[0, 0, 0.1]}>
                    <RoundedBox args={[3.5, 2, 0.1]} radius={0.1} smoothness={4}>
                        <meshStandardMaterial color={BRAND_COLORS.white} roughness={0.2} metalness={0.1} />
                    </RoundedBox>
                    <Text
                        position={[0, 0.2, 0.06]}
                        fontSize={0.25}
                        color={BRAND_COLORS.slateDark}
                        // font="/fonts/Inter-Bold.ttf" // Removed missing font
                        anchorX="center"
                        anchorY="middle"
                        maxWidth={3}
                        textAlign="center"
                    >
                        {messages[nativeLang] || messages['English']}
                    </Text>
                    <Text
                        position={[0, -0.4, 0.06]}
                        fontSize={0.15}
                        color={BRAND_COLORS.slateLight}
                        anchorX="center"
                    >
                        {nativeLang}
                    </Text>
                </group>

                {/* Back Side (Target) */}
                <group rotation={[0, Math.PI, 0]} position={[0, 0, 0.1]}>
                    <RoundedBox args={[3.5, 2, 0.1]} radius={0.1} smoothness={4}>
                        <meshStandardMaterial color={BRAND_COLORS.primary} roughness={0.2} metalness={0.1} />
                    </RoundedBox>
                    <Text
                        position={[0, 0.2, 0.06]}
                        fontSize={0.25}
                        color={BRAND_COLORS.white}
                        anchorX="center"
                        anchorY="middle"
                        maxWidth={3}
                        textAlign="center"
                    >
                        {messages[targetLang] || messages['English']}
                    </Text>
                    <Text
                        position={[0, -0.4, 0.06]}
                        fontSize={0.15}
                        color={BRAND_COLORS.primaryLighter}
                        anchorX="center"
                    >
                        {targetLang}
                    </Text>
                </group>
            </animated.group>
        </group>
    );
};
