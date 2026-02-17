import React, { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { Torus } from '@react-three/drei';
import type { Group } from 'three';
import { BRAND_COLORS } from '../../../lib/brandColors';


export const TotemChronology: React.FC = () => {
    const ref = useRef<Group>(null);
    const ringRef = useRef<any>(null);

    useFrame((state) => {
        if (ref.current) {
            ref.current.rotation.z = state.clock.getElapsedTime() * 0.05;
            ref.current.rotation.x = Math.sin(state.clock.getElapsedTime() * 0.5) * 0.1;
        }
    });

    return (
        <group ref={ref}>
            {/* Main Zodiac Ring */}
            <Torus ref={ringRef} args={[1.5, 0.3, 32, 100]} rotation={[Math.PI / 2, 0, 0]}>
                <meshStandardMaterial
                    color={BRAND_COLORS.yellow}
                    roughness={0.1}
                    metalness={1}
                />
            </Torus>

            {/* Center Dial */}
            <Torus args={[1.0, 0.05, 16, 64]} rotation={[Math.PI / 2, 0, 0]}>
                <meshStandardMaterial color={BRAND_COLORS.yellowLight} emissive={BRAND_COLORS.yellowLight} />
            </Torus>

            {/* Floating Orbs (Planets) */}
            <group rotation={[0, 0, Math.PI / 4]}>
                <mesh position={[1.5, 0, 0]}>
                    <sphereGeometry args={[0.1, 32, 32]} />
                    <meshStandardMaterial color={BRAND_COLORS.pink} emissive={BRAND_COLORS.pink} emissiveIntensity={2} />
                </mesh>
            </group>

            <group rotation={[0, 0, -Math.PI / 3]}>
                <mesh position={[1.5, 0, 0]}>
                    <sphereGeometry args={[0.15, 32, 32]} />
                    <meshStandardMaterial color={BRAND_COLORS.infoLight} emissive={BRAND_COLORS.infoLight} emissiveIntensity={2} />
                </mesh>
            </group>
        </group>
    );
};
