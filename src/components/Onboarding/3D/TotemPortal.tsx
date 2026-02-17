import React, { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { Sphere, MeshDistortMaterial } from '@react-three/drei';
import { Group } from 'three';
import { BRAND_COLORS } from '../../../lib/brandColors';

export const TotemPortal: React.FC = () => {
    const ref = useRef<Group>(null);
    useFrame((state) => {
        if (ref.current) {
            ref.current.rotation.y = state.clock.getElapsedTime() * 0.2;
        }
    });

    return (
        <group ref={ref}>
            {/* Core Globe */}
            <Sphere args={[1.2, 64, 64]}>
                <MeshDistortMaterial
                    color={BRAND_COLORS.info}
                    attach="material"
                    distort={0.3}
                    speed={1.5}
                    roughness={0.2}
                    metalness={0.8}
                />
            </Sphere>
            {/* Orbital Rings */}
            <mesh rotation={[Math.PI / 2, 0, 0]}>
                <torusGeometry args={[1.8, 0.02, 16, 100]} />
                <meshStandardMaterial color={BRAND_COLORS.infoLight} emissive={BRAND_COLORS.infoLight} emissiveIntensity={2} />
            </mesh>
            <mesh rotation={[Math.PI / 3, Math.PI / 4, 0]}>
                <torusGeometry args={[2.2, 0.02, 16, 100]} />
                <meshStandardMaterial color={BRAND_COLORS.infoLighter} emissive={BRAND_COLORS.infoLighter} emissiveIntensity={1} />
            </mesh>
        </group>
    );
};
