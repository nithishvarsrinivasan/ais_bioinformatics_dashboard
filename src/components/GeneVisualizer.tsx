import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { Sphere, MeshDistortMaterial, Text } from '@react-three/drei';
import * as THREE from 'three';

interface SceneProps {
    geneData: Record<string, any>;
    activeGene: string;
}

export default function GeneVisualizer({ geneData, activeGene }: SceneProps) {
    const groupRef = useRef<THREE.Group>(null);

    useFrame((state) => {
        if (groupRef.current) {
            groupRef.current.rotation.y = state.clock.elapsedTime * 0.2;
            groupRef.current.position.y = Math.sin(state.clock.elapsedTime) * 0.2;
        }
    });

    const activeStats = geneData[activeGene];
    // Calculate relative sizes/features based on stats.
    // Using protein length for sphere detail or distortion
    const proteinLen = activeStats?.protein?.length || 500;
    const gcContent = activeStats?.gene?.gc_content || 50;

    // Derive material colors
    const baseColor = activeGene === 'IS1' ? '#4b5563' : '#06b6d4'; // Gray if no stats
    const emissiveColor = activeGene === 'IS1' ? '#1f2937' : '#3b82f6';

    const distortSpeed = (gcContent / 100) * 5;
    const detail = Math.min(Math.max(Math.floor(proteinLen / 10), 10), 64);

    return (
        <group ref={groupRef}>
            <ambientLight intensity={0.5} />
            <directionalLight position={[10, 10, 5]} intensity={1.5} color="#d946ef" />
            <pointLight position={[-10, -10, -5]} intensity={1} color="#06b6d4" />

            <Sphere args={[2, detail, detail]} scale={1.2}>
                <MeshDistortMaterial
                    color={baseColor}
                    emissive={emissiveColor}
                    emissiveIntensity={0.6}
                    roughness={0.2}
                    metalness={0.8}
                    distort={0.4}
                    speed={distortSpeed}
                />
            </Sphere>

            <Text
                position={[0, 3, 0]}
                fontSize={0.8}
                color="#ffffff"
                anchorX="center"
                anchorY="middle"
                outlineWidth={0.05}
                outlineColor="#000000"
            >
                {activeGene}
            </Text>

            <Text
                position={[0, -3.5, 0]}
                fontSize={0.3}
                color="#9ca3af"
                anchorX="center"
                anchorY="middle"
            >
                {activeStats?.gene ? "Sequence Data Active" : "No Direct Sequence Data"}
            </Text>
        </group>
    );
}
