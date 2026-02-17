import React, { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { Torus, Sphere } from '@react-three/drei';
import type { Mesh } from 'three';
import { BRAND_COLORS } from '../../../lib/brandColors';


export const TotemCalendar: React.FC = () => {
    const outerRing = useRef<Mesh>(null);
    const middleRing = useRef<Mesh>(null);
    const innerRing = useRef<Mesh>(null);
    const core = useRef<Mesh>(null);

    useFrame((state) => {
        const t = state.clock.getElapsedTime();

        if (outerRing.current) {
            outerRing.current.rotation.x = t * 0.2;
            outerRing.current.rotation.y = t * 0.1;
        }
        if (middleRing.current) {
            middleRing.current.rotation.x = t * -0.3;
            middleRing.current.rotation.z = t * 0.2;
        }
        if (innerRing.current) {
            innerRing.current.rotation.y = t * 0.4;
            innerRing.current.rotation.x = t * 0.5;
        }
        if (core.current) {
            core.current.scale.setScalar(1 + Math.sin(t * 2) * 0.1);
        }
    });

    return (
        <group>
            {/* Outer Ring: Year */}
            <Torus ref={outerRing} args={[2, 0.05, 16, 100]} rotation={[Math.PI / 2, 0, 0]}>
                <meshStandardMaterial color={BRAND_COLORS.slateLight} metalness={0.8} roughness={0.2} />
            </Torus>

            {/* Middle Ring: Month */}
            <Torus ref={middleRing} args={[1.5, 0.08, 16, 100]}>
                <meshStandardMaterial color={BRAND_COLORS.info} metalness={0.6} roughness={0.2} />
            </Torus>

            {/* Inner Ring: Day */}
            <Torus ref={innerRing} args={[1, 0.1, 16, 100]}>
                <meshStandardMaterial color={BRAND_COLORS.primary} metalness={0.5} roughness={0.2} emissive={BRAND_COLORS.primary} emissiveIntensity={0.2} />
            </Torus>

            {/* Core: Time/Heart */}
            <Sphere ref={core} args={[0.5, 32, 32]}>
                <meshStandardMaterial color={BRAND_COLORS.white} emissive={BRAND_COLORS.white} emissiveIntensity={0.5} wireframe />
            </Sphere>

            {/* Ambient Particles */}
            {Array.from({ length: 20 }).map((_, i) => (
                <MeshParticle key={i} index={i} />
            ))}
        </group>
    );
};

const MeshParticle = ({ index }: { index: number }) => {
    const mesh = useRef<Mesh>(null);
    const randomOffset = useRef(Math.random() * 100);

    useFrame((state) => {
        if (!mesh.current) return;
        const t = state.clock.getElapsedTime() + randomOffset.current;
        const radius = 2.5 + Math.sin(t * 0.5) * 0.5;
        mesh.current.position.x = Math.cos(t * (0.5 + index * 0.01)) * radius;
        mesh.current.position.y = Math.sin(t * (0.3 + index * 0.01)) * radius;
        mesh.current.position.z = Math.sin(t * (0.8 + index * 0.01)) * radius;
    });

    return (
        <Sphere ref={mesh} args={[0.05, 8, 8]}>
            <meshBasicMaterial color={BRAND_COLORS.white} transparent opacity={0.4} />
        </Sphere>
    );
}
