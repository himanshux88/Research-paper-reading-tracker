'use client'

import React from 'react'
import { motion } from 'framer-motion'

interface ProgressRingProps {
    value: number // Expecting 0 to 1
    size?: number
    strokeWidth?: number
    className?: string
}

export function ProgressRing({ value, size = 120, strokeWidth = 10, className = "" }: ProgressRingProps) {
    const radius = (size - strokeWidth) / 2
    const circumference = radius * 2 * Math.PI
    const offset = circumference - (value * circumference)

    return (
        <div className={`relative flex items-center justify-center ${className}`}>
            <svg width={size} height={size} className="transform -rotate-90">
                {/* Background Ring */}
                <circle
                    cx={size / 2}
                    cy={size / 2}
                    r={radius}
                    stroke="currentColor"
                    strokeWidth={strokeWidth}
                    fill="transparent"
                    className="text-muted-foreground/10"
                />
                {/* Progress Ring */}
                <motion.circle
                    cx={size / 2}
                    cy={size / 2}
                    r={radius}
                    stroke="currentColor"
                    strokeWidth={strokeWidth}
                    fill="transparent"
                    strokeDasharray={circumference}
                    initial={{ strokeDashoffset: circumference }}
                    animate={{ strokeDashoffset: offset }}
                    transition={{ duration: 1.5, ease: "easeOut" }}
                    strokeLinecap="round"
                    className="text-primary"
                />
            </svg>
            <div className="absolute flex flex-col items-center justify-center text-center">
                <motion.span
                    initial={{ opacity: 0, scale: 0.5 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ delay: 0.5 }}
                    className="text-2xl font-bold tracking-tighter"
                >
                    {Math.round(value * 100)}%
                </motion.span>
                <span className="text-[10px] uppercase tracking-widest text-muted-foreground font-bold">Complete</span>
            </div>
        </div>
    )
}
