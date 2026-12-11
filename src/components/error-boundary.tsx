'use client'

import React, { Component, ErrorInfo, ReactNode } from 'react'
import { AlertCircle, RefreshCcw } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'

interface Props {
    children?: ReactNode
    fallback?: ReactNode
}

interface State {
    hasError: boolean
    error?: Error
}

export class ErrorBoundary extends Component<Props, State> {
    public state: State = {
        hasError: false
    }

    public static getDerivedStateFromError(error: Error): State {
        return { hasError: true, error }
    }

    public componentDidCatch(error: Error, errorInfo: ErrorInfo) {
        console.error('Uncaught error:', error, errorInfo)
    }

    public render() {
        if (this.state.hasError) {
            if (this.props.fallback) return this.props.fallback

            return (
                <Card className="border-destructive/20 bg-destructive/5 overflow-hidden">
                    <CardContent className="py-12 flex flex-col items-center text-center space-y-4">
                        <div className="h-12 w-12 rounded-full bg-destructive/10 flex items-center justify-center">
                            <AlertCircle className="h-6 w-6 text-destructive" />
                        </div>
                        <div className="space-y-2">
                            <h3 className="text-xl font-bold tracking-tight">Something went wrong</h3>
                            <p className="text-muted-foreground text-sm max-w-xs mx-auto">
                                An unexpected error occurred while rendering this section.
                            </p>
                        </div>
                        <Button
                            variant="outline"
                            size="sm"
                            className="gap-2"
                            onClick={() => this.setState({ hasError: false })}
                        >
                            <RefreshCcw className="h-3.5 w-3.5" />
                            Try again
                        </Button>
                    </CardContent>
                </Card>
            )
        }

        return this.props.children
    }
}
