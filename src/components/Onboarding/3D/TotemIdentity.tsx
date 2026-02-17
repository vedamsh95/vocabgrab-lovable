import React, { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { RoundedBox } from '@react-three/drei';
import { Group } from 'three';
import { BRAND_COLORS } from '../../../lib/brandColors';

export const TotemIdentity: React.FC = () => {
    const ref = useRef<Group>(null);
    useFrame((state) => {
        if (ref.current) {
            ref.current.rotation.y = Math.sin(state.clock.getElapsedTime() * 0.5) * 0.3;
            ref.current.rotation.z = Math.cos(state.clock.getElapsedTime() * 0.3) * 0.1;
            ref.current.position.y = Math.sin(state.clock.getElapsedTime()) * 0.1;
        }
    });

    return (
        <group ref={ref}>
            {/* ID Card */}
            <RoundedBox args={[2, 1.2, 0.1]} radius={0.1} smoothness={4}>
                <meshPhysicalMaterial
                    color={BRAND_COLORS.white}
                    roughness={0.2}
                    metalness={0.1}
                    transmission={0.2}
                    thickness={1}
                />
            </RoundedBox>

            {/* Chip */}
            <mesh position={[-0.7, 0.2, 0.06]}>
                <boxGeometry args={[0.3, 0.2, 0.01]} />
                <meshStandardMaterial color={BRAND_COLORS.gold} metalness={1} roughness={0.3} />
            </mesh>

            {/* Photo Placeholder */}
            <mesh position={[0.5, 0, 0.06]}>
                <circleGeometry args={[0.3, 32]} />
                <meshStandardMaterial color={BRAND_COLORS.grayLight} />
            </mesh>

            {/* Text Lines */}
            <mesh position={[-0.4, -0.2, 0.06]}>
                <planeGeometry args={[0.8, 0.05]} />
                <meshStandardMaterial color={BRAND_COLORS.grayMid} />
            </mesh>
            <mesh position={[-0.4, -0.35, 0.06]}>
                <planeGeometry args={[0.6, 0.05]} />
                <meshStandardMaterial color={BRAND_COLORS.grayMid} />
            </mesh>
        </group>
    );
};
