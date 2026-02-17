import React, { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { Group } from 'three';
import { BRAND_COLORS } from '../../../lib/brandColors';

export const TotemDrive: React.FC = () => {
    const ref = useRef<Group>(null);
    useFrame((state) => {
        if (ref.current) {
            // Banking turn animation
            ref.current.rotation.z = Math.sin(state.clock.getElapsedTime()) * 0.2;
            ref.current.rotation.x = Math.sin(state.clock.getElapsedTime() * 0.5) * 0.1;
        }
    });

    return (
        <group ref={ref}>
            {/* Abstract Paper Plane / Jet */}
            <mesh rotation={[0, -Math.PI / 2, 0]}>
                <coneGeometry args={[0.5, 2, 4]} />
                <meshStandardMaterial color={BRAND_COLORS.errorRose} roughness={0.4} metalness={0.6} />
            </mesh>

            {/* Wings */}
            <mesh position={[0, -0.2, 0]} rotation={[Math.PI / 2, 0, 0]}>
                <boxGeometry args={[1.5, 0.1, 0.8]} />
                <meshStandardMaterial color={BRAND_COLORS.errorDark} roughness={0.4} metalness={0.6} />
            </mesh>

            {/* Tail */}
            <mesh position={[0, 0.6, -0.2]} rotation={[Math.PI / 4, 0, 0]}>
                <boxGeometry args={[0.1, 0.5, 0.5]} />
                <meshStandardMaterial color={BRAND_COLORS.errorDark} />
            </mesh>
        </group>
    );
};
