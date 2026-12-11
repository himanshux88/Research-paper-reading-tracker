'use client'

import React from 'react'
import { motion } from 'framer-motion'
import { BookPlus, Sparkles } from 'lucide-react'
import { Button } from '@/components/ui/button'

interface EmptyStateProps {
    title: string
    description: string
    actionLabel?: string
    onAction?: () => void
}

export function EmptyState({ title, description, actionLabel, onAction }: EmptyStateProps) {
    return (
        <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="flex flex-col items-center justify-center py-24 px-6 text-center border-2 border-dashed border-border/40 rounded-3xl bg-muted/5 glass"
        >
            <div className="relative mb-6">
                <div className="h-24 w-24 rounded-full bg-primary/5 flex items-center justify-center">
                    <BookPlus className="h-10 w-10 text-primary/40" />
                </div>
                <motion.div
                    animate={{
                        scale: [1, 1.2, 1],
                        rotate: [0, 10, -10, 0]
                    }}
                    transition={{
                        duration: 4,
                        repeat: Infinity,
                        ease: "easeInOut"
                    }}
                    className="absolute -top-1 -right-1"
                >
                    <Sparkles className="h-6 w-6 text-primary" />
                </motion.div>
            </div>

            <h3 className="text-2xl font-bold tracking-tight mb-2">{title}</h3>
            <p className="text-muted-foreground max-w-sm mb-8">
                {description}
            </p>

            {actionLabel && onAction && (
                <Button onClick={onAction} className="gap-2 py-6 px-8 rounded-2xl shadow-lg shadow-primary/10">
                    <BookPlus className="h-4 w-4" />
                    {actionLabel}
                </Button>
            )}
        </motion.div>
    )
}
