'use client'

import React, { useRef, useMemo } from 'react'
import { Canvas, useFrame } from '@react-three/fiber'
import { Float, PerspectiveCamera } from '@react-three/drei'
import * as THREE from 'three'

function PaperSheet({ position, rotation, opacity, scale }: {
    position: [number, number, number],
    rotation: [number, number, number],
    opacity: number,
    scale: number
}) {
    return (
        <Float
            speed={1.2}
            rotationIntensity={0.8}
            floatIntensity={1.5}
            position={position}
        >
            <mesh rotation={rotation} scale={scale}>
                <planeGeometry args={[1, 1.41]} />
                <meshStandardMaterial
                    color="#ffffff"
                    transparent
                    opacity={opacity}
                    side={THREE.DoubleSide}
                    roughness={0.8}
                />
            </mesh>
        </Float>
    )
}

function Rig() {
    return useFrame((state) => {
        state.camera.position.x = THREE.MathUtils.lerp(state.camera.position.x, state.mouse.x * 2, 0.03)
        state.camera.position.y = THREE.MathUtils.lerp(state.camera.position.y, state.mouse.y * 2, 0.03)
        state.camera.lookAt(0, 0, 0)
    })
}

export function HeroScene() {
    const sheets = useMemo(() => [
        // Foreground
        { position: [-6, 2, 2] as [number, number, number], rotation: [0.5, 0.2, 0.1] as [number, number, number], opacity: 0.08, scale: 2.5 },
        { position: [7, -3, 3] as [number, number, number], rotation: [-0.2, 0.4, 0.3] as [number, number, number], opacity: 0.06, scale: 3 },

        // Midground
        { position: [-3, -4, -2] as [number, number, number], rotation: [0.1, -0.3, 0.2] as [number, number, number], opacity: 0.04, scale: 2 },
        { position: [4, 5, -3] as [number, number, number], rotation: [0.3, 0.1, -0.1] as [number, number, number], opacity: 0.03, scale: 1.8 },

        // Background (Depth simulation)
        { position: [0, 0, -8] as [number, number, number], rotation: [0.6, 0.6, 0.6] as [number, number, number], opacity: 0.015, scale: 1.5 },
        { position: [-8, 6, -10] as [number, number, number], rotation: [-0.4, 0.2, -0.2] as [number, number, number], opacity: 0.01, scale: 1.2 },
        { position: [10, -8, -12] as [number, number, number], rotation: [0.2, -0.5, 0.4] as [number, number, number], opacity: 0.01, scale: 1.4 },
    ], [])

    return (
        <div className="absolute inset-0 pointer-events-none overflow-hidden">
            <Canvas dpr={[1, 2]} gl={{ antialias: true }}>
                <PerspectiveCamera makeDefault position={[0, 0, 15]} fov={50} />
                <ambientLight intensity={1.5} />
                <pointLight position={[10, 10, 10]} intensity={1} />

                {sheets.map((sheet, i) => (
                    <PaperSheet key={i} {...sheet} />
                ))}

                <Rig />
            </Canvas>
        </div>
    )
}
