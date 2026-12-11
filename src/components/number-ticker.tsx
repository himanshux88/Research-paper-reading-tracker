'use client'

import React, { useEffect, useState } from 'react'
import { motion, useSpring, useTransform, animate } from 'framer-motion'

export function NumberTicker({
    value,
    direction = 'up',
    delay = 0,
    className,
}: {
    value: number
    direction?: 'up' | 'down'
    delay?: number
    className?: string
}) {
    const [displayValue, setDisplayValue] = useState(direction === 'down' ? value : 0)

    useEffect(() => {
        const controls = animate(direction === 'down' ? value : 0, direction === 'down' ? 0 : value, {
            duration: 1.5,
            delay,
            ease: 'easeOut',
            onUpdate(value) {
                setDisplayValue(Math.floor(value))
            },
        })
        return () => controls.stop()
    }, [value, direction, delay])

    return (
        <span className={className}>
            {displayValue}
        </span>
    )
}
