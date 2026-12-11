'use client'

import React, { useRef, useMemo } from 'react'
import { Canvas, useFrame } from '@react-three/fiber'
import { Float, Sphere, MeshDistortMaterial } from '@react-three/drei'
import * as THREE from 'three'

function FloatingShape({ position, color, speed, distort }: { position: [number, number, number], color: string, speed: number, distort: number }) {
    return (
        <Float speed={speed} rotationIntensity={0.5} floatIntensity={1}>
            <Sphere args={[1, 64, 64]} position={position}>
                <MeshDistortMaterial
                    color={color}
                    speed={speed}
                    distort={distort}
                    radius={1}
                    transparent
                    opacity={0.08}
                />
            </Sphere>
        </Float>
    )
}

function Rig() {
    return useFrame((state) => {
        state.camera.position.x = THREE.MathUtils.lerp(state.camera.position.x, state.mouse.x * 0.5, 0.05)
        state.camera.position.y = THREE.MathUtils.lerp(state.camera.position.y, state.mouse.y * 0.5, 0.05)
        state.camera.lookAt(0, 0, 0)
    })
}

export function BackgroundScene() {
    return (
        <div className="fixed inset-0 -z-50 pointer-events-none opacity-40">
            <Canvas camera={{ position: [0, 0, 10], fov: 75 }}>
                <ambientLight intensity={1.5} />
                <pointLight position={[10, 10, 10]} intensity={1} />

                <FloatingShape position={[-4, 2, -2]} color="#6366f1" speed={2} distort={0.4} />
                <FloatingShape position={[4, -3, -4]} color="#a855f7" speed={1.5} distort={0.3} />
                <FloatingShape position={[0, 4, -6]} color="#3b82f6" speed={1} distort={0.5} />
                <FloatingShape position={[-6, -4, -2]} color="#2dd4bf" speed={2.5} distort={0.2} />

                <Rig />
            </Canvas>
            <div className="absolute inset-0 bg-gradient-to-b from-transparent via-background/50 to-background" />
        </div>
    )
}
