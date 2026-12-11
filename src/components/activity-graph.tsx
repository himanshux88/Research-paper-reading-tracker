'use client'

import React, { useRef, useMemo } from 'react'
import { Canvas, useFrame } from '@react-three/fiber'
import { OrbitControls, Float, Text, MeshDistortMaterial } from '@react-three/drei'
import * as THREE from 'three'

function ActivityNode({ position, label, scale = 1 }: { position: [number, number, number], label: string, scale?: number }) {
    const meshRef = useRef<THREE.Mesh>(null!)

    return (
        <Float speed={2} rotationIntensity={0.5} floatIntensity={1}>
            <mesh ref={meshRef} position={position}>
                <sphereGeometry args={[0.3 * scale, 32, 32]} />
                <MeshDistortMaterial
                    color="#6366f1"
                    speed={4}
                    distort={0.3}
                    radius={1}
                />
            </mesh>
            <Text
                position={[position[0], position[1] - 0.6 * scale, position[2]]}
                fontSize={0.2}
                color="#94a3b8"
                anchorX="center"
                anchorY="middle"
                font="https://fonts.gstatic.com/s/inter/v12/UcCO3FwrK3iLTeHuS_fvQtMwCp50KnMw2boKoduKmMEVuLyfAZ9hjp-Ek-_EeA.woff"
            >
                {label}
            </Text>
        </Float>
    )
}

function Connections({ nodes }: { nodes: [number, number, number][] }) {
    const points = useMemo(() => nodes.map(p => new THREE.Vector3(...p)), [nodes])
    const lineGeometry = useMemo(() => new THREE.BufferGeometry().setFromPoints(points), [points])
    const material = useMemo(() => new THREE.LineBasicMaterial({ color: "#6366f1", transparent: true, opacity: 0.15 }), [])
    const line = useMemo(() => new THREE.Line(lineGeometry, material), [lineGeometry, material])

    return <primitive object={line} />
}

export function ActivityGraph() {
    const nodes: [number, number, number][] = [
        [-2, 0, 0],
        [-1, 1, 0],
        [0, 0.5, 1],
        [1, -0.5, 0],
        [2, 0, -1],
    ]

    return (
        <div className="h-[450px] w-full rounded-3xl glass border-border/5 overflow-hidden relative group">
            <div className="absolute top-10 left-10 z-10 space-y-2">
                <h3 className="text-[10px] font-bold uppercase tracking-[0.3em] text-primary/40">Reading Velocity</h3>
                <p className="text-3xl font-bold tracking-tight text-foreground/90">Active Clusters</p>
            </div>

            <Canvas camera={{ position: [0, 0, 5], fov: 45 }} dpr={[1, 2]}>
                <ambientLight intensity={0.5} />
                <pointLight position={[10, 10, 10]} intensity={1} />
                <spotLight position={[-10, 10, 10]} angle={0.15} penumbra={1} intensity={1} />

                <ActivityNode position={nodes[0]} label="NLP" scale={1.2} />
                <ActivityNode position={nodes[1]} label="Transformers" scale={0.8} />
                <ActivityNode position={nodes[2]} label="Vision" scale={1.5} />
                <ActivityNode position={nodes[3]} label="RL" scale={1} />
                <ActivityNode position={nodes[4]} label="GenAI" scale={0.9} />

                <Connections nodes={nodes} />

                <OrbitControls enableZoom={false} makeDefault />
            </Canvas>
            <div className="absolute bottom-10 right-10 z-10">
                <div className="flex items-center gap-2 px-4 py-2 bg-primary/5 rounded-full border border-primary/10">
                    <div className="h-2 w-2 rounded-full bg-primary animate-pulse" />
                    <span className="text-[10px] font-bold text-primary/60 uppercase tracking-widest">Live Updates</span>
                </div>
            </div>
        </div>
    )
}
