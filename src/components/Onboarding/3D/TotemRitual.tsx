import React, { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { Group } from 'three';
import { Cone } from '@react-three/drei';

export const TotemRitual: React.FC = () => {
    const ref = useRef<Group>(null);

    useFrame((state) => {
        if (ref.current) {
            // Floating up and down
            ref.current.position.y = Math.sin(state.clock.getElapsedTime()) * 0.2;
            // Slowly rotating to show sand
            ref.current.rotation.y = state.clock.getElapsedTime() * 0.3;
        }
    });

    return (
        <group ref={ref}>
            {/* Top Glass */}
            <Cone args={[0.8, 1, 32]} position={[0, 0.5, 0]} rotation={[0, 0, Math.PI]}>
                <meshPhysicalMaterial
                    color="#a7f3d0"
                    transmission={0.6}
                    opacity={0.5}
                    transparent
                    roughness={0}
                    thickness={0.5}
                />
            </Cone>
            {/* Bottom Glass */}
            <Cone args={[0.8, 1, 32]} position={[0, -0.5, 0]}>
                <meshPhysicalMaterial
                    color="#a7f3d0"
                    transmission={0.6}
                    opacity={0.5}
                    transparent
                    roughness={0}
                    thickness={0.5}
                />
            </Cone>

            {/* Sand (Gold) */}
            <Cone args={[0.7, 0.4, 32]} position={[0, -0.8, 0]}>
                <meshStandardMaterial color="#d97706" />
            </Cone>

            {/* Frame */}
            <mesh position={[0, 1.05, 0]}>
                <cylinderGeometry args={[0.9, 0.9, 0.1, 32]} />
                <meshStandardMaterial color="#78350f" />
            </mesh>
            <mesh position={[0, -1.05, 0]}>
                <cylinderGeometry args={[0.9, 0.9, 0.1, 32]} />
                <meshStandardMaterial color="#78350f" />
            </mesh>
        </group>
    );
};
