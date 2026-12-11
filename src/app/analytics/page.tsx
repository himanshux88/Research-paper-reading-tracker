'use client'

import React from 'react'
import { motion } from 'framer-motion'
import {
    TrendingUp,
    BarChart3,
    PieChart,
    Target,
    Zap,
    MessageSquare,
    ArrowRight,
    ChevronRight,
    Info
} from 'lucide-react'
import {
    ResponsiveContainer,
    FunnelChart,
    Funnel,
    LabelList,
    Tooltip,
    ScatterChart,
    Scatter,
    XAxis,
    YAxis,
    ZAxis,
    CartesianGrid,
    BarChart,
    Bar,
    Legend,
    Cell
} from 'recharts'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'

import { getPapers } from '@/app/actions/papers'
import { EmptyState } from '@/components/empty-state'
import { ProgressRing } from '@/components/progress-ring'

const scatterData = [
    { name: 'Vaswani et al. (Transformer)', citations: 120000, impact: 10 },
    { name: 'Devlin et al. (BERT)', citations: 85000, impact: 9.5 },
    { name: 'Brown et al. (GPT-3)', citations: 25000, impact: 9.8 },
    { name: 'He et al. (ResNet)', citations: 150000, impact: 9.9 },
    { name: 'Mnih et al. (DQN)', citations: 22000, impact: 9.2 },
    { name: 'Silver et al. (AlphaGo)', citations: 18000, impact: 9.4 },
]

const getCalculatedStats = (papers: any[]) => {
    const statusCounts = {
        ABSTRACT_READ: papers.filter(p => p.status === 'ABSTRACT_READ').length,
        INTRODUCTION_DONE: papers.filter(p => p.status === 'INTRODUCTION_DONE').length,
        METHODOLOGY_DONE: papers.filter(p => p.status === 'METHODOLOGY_DONE').length,
        RESULTS_ANALYZED: papers.filter(p => p.status === 'RESULTS_ANALYZED').length,
        FULLY_READ: papers.filter(p => p.status === 'FULLY_READ').length,
        NOTES_COMPLETED: papers.filter(p => p.status === 'NOTES_COMPLETED').length,
    }

    const funnel = [
        { name: 'Abstract', value: papers.length, fill: 'oklch(0.6 0.1 200 / 0.4)' },
        { name: 'Introduction', value: statusCounts.INTRODUCTION_DONE + statusCounts.METHODOLOGY_DONE + statusCounts.RESULTS_ANALYZED + statusCounts.FULLY_READ + statusCounts.NOTES_COMPLETED, fill: 'oklch(0.5 0.15 240 / 0.5)' },
        { name: 'Methodology', value: statusCounts.METHODOLOGY_DONE + statusCounts.RESULTS_ANALYZED + statusCounts.FULLY_READ + statusCounts.NOTES_COMPLETED, fill: 'oklch(0.45 0.18 240 / 0.6)' },
        { name: 'Results', value: statusCounts.RESULTS_ANALYZED + statusCounts.FULLY_READ + statusCounts.NOTES_COMPLETED, fill: 'oklch(0.4 0.2 240 / 0.7)' },
        { name: 'Fully Read', value: statusCounts.FULLY_READ + statusCounts.NOTES_COMPLETED, fill: 'oklch(0.3 0.15 240 / 0.8)' },
        { name: 'Notes Done', value: statusCounts.NOTES_COMPLETED, fill: 'oklch(0.25 0.02 240)' },
    ]

    const domainData: Record<string, { name: string, completed: number, active: number, totalCitations: number, count: number }> = {}
    papers.forEach(p => {
        const d = p.domain || 'General'
        if (!domainData[d]) {
            domainData[d] = { name: d, completed: 0, active: 0, totalCitations: 0, count: 0 }
        }
        if (p.status === 'FULLY_READ' || p.status === 'NOTES_COMPLETED') domainData[d].completed++
        else domainData[d].active++

        domainData[d].totalCitations += p.citations || 0
        domainData[d].count++
    })

    const stacked = Object.values(domainData).map(d => ({
        name: d.name,
        completed: d.completed,
        reading: d.active,
        avgCitations: d.count > 0 ? Math.round(d.totalCitations / d.count) : 0
    }))

    const scatter = papers.map(p => ({
        name: p.title,
        citations: p.citations || 0,
        impactScore: p.impactScore,
        impactValue: p.impactScore === 'HIGH_IMPACT' ? 10 : p.impactScore === 'MEDIUM_IMPACT' ? 5 : p.impactScore === 'LOW_IMPACT' ? 2 : 0
    }))

    const completionRatio = papers.length > 0 ? (statusCounts.FULLY_READ + statusCounts.NOTES_COMPLETED) / papers.length : 0

    return { statusCounts, funnel, stacked, scatter, completionRatio }
}

import { useRouter } from 'next/navigation'

export default function AnalyticsPage() {
    const router = useRouter()
    const [papers, setPapers] = React.useState<any[]>([])
    const [loading, setLoading] = React.useState(true)

    const fetch = async () => {
        const res = await getPapers()
        if (res.success) {
            setPapers(res.data)
        }
        setLoading(false)
    }

    React.useEffect(() => {
        fetch()
    }, [])

    const { statusCounts, funnel, stacked, scatter, completionRatio } = getCalculatedStats(papers)

    const insights = [
        {
            title: "Library Volume",
            description: `You have ${papers.length} papers in your library. ${statusCounts.FULLY_READ + statusCounts.NOTES_COMPLETED} papers fully analyzed.`,
            icon: Zap,
            color: "text-blue-500",
            bg: "bg-blue-500/10"
        },
        {
            title: "Average Citations",
            description: `Global library impact: ${papers.length > 0 ? Math.round(papers.reduce((acc, p) => acc + (p.citations || 0), 0) / papers.length) : 0} citations per paper.`,
            icon: Zap,
            color: "text-blue-500",
            bg: "bg-blue-500/10"
        },
        {
            title: "Analysis Backlog",
            description: `Still in progress: ${papers.length - (statusCounts.FULLY_READ + statusCounts.NOTES_COMPLETED)} papers.`,
            icon: Target,
            color: "text-indigo-500",
            bg: "bg-indigo-500/10"
        }
    ]
    return (
        <div className="space-y-12 pb-20 max-w-7xl mx-auto px-4 md:px-8">
            <header className="space-y-4">
                <div className="flex items-center gap-2 text-primary font-bold text-xs uppercase tracking-[0.3em]">
                    <BarChart3 className="h-4 w-4" />
                    Intelligence
                </div>
                <h1 className="text-5xl font-extrabold tracking-tighter text-foreground/90">Analytics</h1>
                <p className="text-muted-foreground text-lg max-w-2xl">
                    Deep insights into your reading behavior, impact distribution, and research focus.
                </p>
            </header>

            {papers.length === 0 && !loading ? (
                <div className="py-10">
                    <EmptyState
                        title="No Research Data Yet"
                        description="When you start reading papers, your research insights will appear here."
                        actionLabel="Go to Library"
                        onAction={() => router.push('/')}
                    />
                </div>
            ) : (
                <>
                    {/* Progress Overview */}
                    <section className="grid grid-cols-1 md:grid-cols-4 gap-6">
                        <Card className="glass flex flex-col items-center justify-center p-8 border-primary/10">
                            <ProgressRing value={completionRatio} size={160} strokeWidth={12} />
                            <div className="mt-4 text-center">
                                <h4 className="text-sm font-bold text-muted-foreground uppercase tracking-wider">Completion Rate</h4>
                                <p className="text-xs text-muted-foreground/60 mt-1">{statusCounts.FULLY_READ + statusCounts.NOTES_COMPLETED} of {papers.length} papers fully read</p>
                            </div>
                        </Card>

                        <div className="md:col-span-3 grid grid-cols-1 sm:grid-cols-3 gap-6">
                            {insights.map((insight, index) => (
                                <motion.div
                                    key={insight.title}
                                    initial={{ opacity: 0, y: 20 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    transition={{ delay: index * 0.1 }}
                                >
                                    <Card className="glass h-full group hover:bg-card/60 transition-all border-border/20">
                                        <CardContent className="pt-6">
                                            <div className={`h-12 w-12 rounded-xl ${insight.bg} flex items-center justify-center mb-4 transition-transform group-hover:scale-110`}>
                                                <insight.icon className={`h-6 w-6 ${insight.color}`} />
                                            </div>
                                            <h3 className="font-bold text-xl mb-2">{insight.title}</h3>
                                            <p className="text-muted-foreground text-sm leading-relaxed">
                                                {insight.description}
                                            </p>
                                        </CardContent>
                                    </Card>
                                </motion.div>
                            ))}
                        </div>
                    </section>

                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                        {/* Funnel Chart */}
                        <motion.div
                            initial={{ opacity: 0, scale: 0.95 }}
                            animate={{ opacity: 1, scale: 1 }}
                            transition={{ delay: 0.3 }}
                        >
                            <Card className="glass border-border/10 overflow-hidden">
                                <CardHeader>
                                    <CardTitle className="flex items-center gap-2">
                                        <PieChart className="h-5 w-5 text-primary" />
                                        Reading Pipeline
                                    </CardTitle>
                                    <CardDescription>Progression from discovery to completion</CardDescription>
                                </CardHeader>
                                <CardContent className="h-[400px]">
                                    <ResponsiveContainer width="100%" height="100%">
                                        <FunnelChart>
                                            <Tooltip
                                                contentStyle={{ backgroundColor: 'oklch(0.99 0.002 240)', borderRadius: '12px', border: '1px solid oklch(0.92 0.01 240)' }}
                                            />
                                            <Funnel
                                                dataKey="value"
                                                data={funnel}
                                                isAnimationActive
                                            >
                                                <LabelList position="right" fill="oklch(0.45 0.02 240)" dataKey="name" stroke="none" />
                                            </Funnel>
                                        </FunnelChart>
                                    </ResponsiveContainer>
                                </CardContent>
                            </Card>
                        </motion.div>

                        {/* Stacked Bar Chart */}
                        <motion.div
                            initial={{ opacity: 0, scale: 0.95 }}
                            animate={{ opacity: 1, scale: 1 }}
                            transition={{ delay: 0.4 }}
                        >
                            <Card className="glass border-border/10 overflow-hidden">
                                <CardHeader>
                                    <CardTitle className="flex items-center gap-2">
                                        <BarChart3 className="h-5 w-5 text-primary" />
                                        Domain Distribution
                                    </CardTitle>
                                    <CardDescription>Reading stage breakdown by research field</CardDescription>
                                </CardHeader>
                                <CardContent className="h-[400px]">
                                    <ResponsiveContainer width="100%" height="100%">
                                        <BarChart data={stacked} margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
                                            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="oklch(0.92 0.01 240)" />
                                            <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fill: 'oklch(0.45 0.02 240)', fontSize: 12 }} />
                                            <YAxis axisLine={false} tickLine={false} tick={{ fill: 'oklch(0.45 0.02 240)', fontSize: 12 }} />
                                            <Tooltip
                                                cursor={{ fill: 'oklch(0.25 0.02 240 / 0.05)' }}
                                                contentStyle={{ backgroundColor: 'oklch(0.99 0.002 240)', borderRadius: '12px', border: '1px solid oklch(0.92 0.01 240)' }}
                                            />
                                            <Legend iconType="circle" />
                                            <Bar dataKey="completed" stackId="a" fill="oklch(0.25 0.02 240)" radius={[0, 0, 0, 0]} />
                                            <Bar dataKey="reading" stackId="a" fill="oklch(0.4 0.2 240 / 0.7)" />
                                            <Bar dataKey="toread" stackId="a" fill="oklch(0.6 0.1 200 / 0.4)" radius={[6, 6, 0, 0]} />
                                        </BarChart>
                                    </ResponsiveContainer>
                                </CardContent>
                            </Card>
                        </motion.div>

                        {/* Scatter Plot */}
                        <motion.div
                            initial={{ opacity: 0, scale: 0.95 }}
                            animate={{ opacity: 1, scale: 1 }}
                            transition={{ delay: 0.5 }}
                            className="lg:col-span-2"
                        >
                            <Card className="glass border-border/10 overflow-hidden">
                                <CardHeader>
                                    <CardTitle className="flex items-center gap-2">
                                        <Target className="h-5 w-5 text-primary" />
                                        Citation vs Impact Map
                                    </CardTitle>
                                    <CardDescription>Correlation between paper reach and scholarly impact</CardDescription>
                                </CardHeader>
                                <CardContent className="h-[500px]">
                                    <ResponsiveContainer width="100%" height="100%">
                                        <ScatterChart margin={{ top: 20, right: 20, bottom: 20, left: 20 }}>
                                            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="oklch(0.92 0.01 240)" />
                                            <XAxis
                                                type="number"
                                                dataKey="citations"
                                                name="citations"
                                                unit=" refs"
                                                axisLine={false}
                                                tickLine={false}
                                                tick={{ fill: 'oklch(0.45 0.02 240)', fontSize: 12 }}
                                                label={{ value: 'Citations', position: 'bottom', offset: 0, fill: 'oklch(0.45 0.02 240)' }}
                                            />
                                            <YAxis
                                                type="number"
                                                dataKey="impactValue"
                                                name="Impact"
                                                axisLine={false}
                                                tickLine={false}
                                                tick={false}
                                                domain={[0, 12]}
                                                label={{ value: 'Impact Score', angle: -90, position: 'left', fill: 'oklch(0.45 0.02 240)' }}
                                            />
                                            <Tooltip
                                                cursor={{ strokeDasharray: '3 3' }}
                                                wrapperStyle={{ pointerEvents: 'none' }}
                                                content={({ active, payload }) => {
                                                    if (active && payload && payload.length) {
                                                        const data = payload[0].payload;
                                                        return (
                                                            <div className="glass p-4 border border-border/20 rounded-xl shadow-xl pointer-events-none">
                                                                <p className="font-bold text-sm mb-1">{data.name}</p>
                                                                <div className="text-xs text-muted-foreground space-y-1">
                                                                    <p>Citations: <span className="text-foreground font-semibold">{data.citations}</span></p>
                                                                    <p>Impact: <span className="text-foreground font-semibold uppercase">{data.impactScore?.replace('_', ' ') || 'UNKNOWN'}</span></p>
                                                                </div>
                                                            </div>
                                                        );
                                                    }
                                                    return null;
                                                }}
                                            />
                                            <Scatter name="Papers" data={scatter} fill="oklch(0.25 0.02 240)">
                                                {scatter.map((entry, index) => (
                                                    <Cell
                                                        key={`cell-${index}`}
                                                        fill={entry.impactValue > 8 ? 'oklch(0.25 0.02 240)' : 'oklch(0.25 0.02 240 / 0.3)'}
                                                        className="transition-all duration-300 hover:scale-125 hover:opacity-100"
                                                        opacity={0.6}
                                                    />
                                                ))}
                                            </Scatter>
                                        </ScatterChart>
                                    </ResponsiveContainer>
                                </CardContent>
                            </Card>
                        </motion.div>
                    </div>
                </>
            )}
        </div>
    )
}
