'use client'

import React, { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import dynamic from 'next/dynamic'
import {
  LayoutGrid,
  List,
  Search,
  Filter,
  MoreVertical,
  BookOpen,
  Clock,
  TrendingUp,
  Calendar,
  ChevronRight,
  SlidersHorizontal,
  CheckCircle2,
  FlaskConical,
  Zap,
} from 'lucide-react'
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
  SheetFooter,
} from "@/components/ui/sheet"
import { Checkbox } from "@/components/ui/checkbox"
import { Separator } from "@/components/ui/separator"
import { isWithinInterval, subWeeks, subMonths } from 'date-fns'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import {
  HoverCard,
  HoverCardContent,
  HoverCardTrigger,
} from '@/components/ui/hover-card'
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs'

import { getPapers, updatePaperStatus, deletePaper } from '@/app/actions/papers'
import { PaperStatus } from '@prisma/client'
import { useRouter } from 'next/navigation'

import { ActivityGraph } from '@/components/activity-graph'
import { AddPaperDialog } from '@/components/add-paper-dialog'
import { LibrarySkeleton } from '@/components/library-skeleton'

import { toast } from 'sonner'
import { NumberTicker } from '@/components/number-ticker'
import { formatDistanceToNow } from 'date-fns'
import { ErrorBoundary } from '@/components/error-boundary'
import { EmptyState } from '@/components/empty-state'
import { useOptimistic, useTransition } from 'react'
import { ActionResponse } from '@/app/actions/papers'

const HeroScene = dynamic(() => import('@/components/hero-scene').then(mod => mod.HeroScene), {
  ssr: false,
  loading: () => <div className="absolute inset-0 bg-transparent" />
})

export default function DashboardPage() {
  const router = useRouter()
  const [isPending, startTransition] = useTransition()
  const [view, setView] = useState<'grid' | 'table'>('grid')
  const [isLoading, setIsLoading] = useState(false)
  const [papers, setPapers] = useState<any[]>([])
  const [searchQuery, setSearchQuery] = useState('')

  const [selectedStages, setSelectedStages] = useState<string[]>([])
  const [selectedDomains, setSelectedDomains] = useState<string[]>([])
  const [selectedImpacts, setSelectedImpacts] = useState<string[]>([])
  const [dateFilter, setDateFilter] = useState<'week' | 'month' | '3months' | 'all'>('all')

  // Optimistic state for papers
  const [optimisticPapers, addOptimisticPaper] = useOptimistic(
    papers,
    (state, { action, payload }: { action: 'update' | 'delete', payload: any }) => {
      if (action === 'update') {
        return state.map(p => p.id === payload.id ? { ...p, status: payload.status } : p)
      }
      if (action === 'delete') {
        return state.filter(p => p.id !== payload.id)
      }
      return state
    }
  )

  const fetchPapers = async () => {
    setIsLoading(true)
    try {
      const res = await getPapers()
      if (res.success) {
        setPapers(res.data)
      } else {
        toast.error(res.error || "Failed to load library")
      }
    } finally {
      setIsLoading(false)
    }
  }

  React.useEffect(() => {
    fetchPapers()
  }, [])

  const handleSearch = () => {
    setIsLoading(true)
    setTimeout(() => {
      setIsLoading(false)
      toast.success('Search results updated', {
        description: 'Filtered papers matching your query.',
      })
    }, 800)
  }

  const filteredPapers = optimisticPapers.filter(p => {
    const matchesSearch = p.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (p.authors && p.authors.toLowerCase().includes(searchQuery.toLowerCase()))

    const matchesStage = selectedStages.length === 0 || selectedStages.includes(p.status)
    const matchesDomain = selectedDomains.length === 0 || selectedDomains.includes(p.domain)
    const matchesImpact = selectedImpacts.length === 0 || selectedImpacts.includes(p.impactScore)

    let matchesDate = true
    if (dateFilter !== 'all') {
      const now = new Date()
      const paperDate = new Date(p.createdAt)
      if (dateFilter === 'week') matchesDate = isWithinInterval(paperDate, { start: subWeeks(now, 1), end: now })
      else if (dateFilter === 'month') matchesDate = isWithinInterval(paperDate, { start: subMonths(now, 1), end: now })
      else if (dateFilter === '3months') matchesDate = isWithinInterval(paperDate, { start: subMonths(now, 3), end: now })
    }

    return matchesSearch && matchesStage && matchesDomain && matchesImpact && matchesDate
  })

  const handleStatusChange = async (id: string, status: PaperStatus) => {
    startTransition(async () => {
      addOptimisticPaper({ action: 'update', payload: { id, status } })
      const res = await updatePaperStatus(id, status)
      if (res.success) {
        toast.success(`Status updated to ${status}`)
        // fetchPapers() // Revalidation handles this via revalidatePath
      } else {
        toast.error(res.error || "Update failed")
        fetchPapers() // Rollback/Resync
      }
    })
  }

  const handleDelete = async (id: string) => {
    startTransition(async () => {
      addOptimisticPaper({ action: 'delete', payload: { id } })
      const res = await deletePaper(id)
      if (res.success) {
        toast.success('Paper deleted')
      } else {
        toast.error(res.error || "Deletion failed")
        fetchPapers() // Rollback/Resync
      }
    })
  }

  return (
    <div className="relative space-y-12 pb-20">
      <header className="relative flex flex-col md:flex-row md:items-end justify-between gap-6 px-1 py-10 rounded-3xl overflow-hidden min-h-[220px]">
        {/* Three.js Hero Background */}
        <HeroScene />

        <div className="space-y-2 relative z-10 px-6">
          <div className="flex items-center gap-2 text-primary font-bold text-xs uppercase tracking-[0.3em]">
            <TrendingUp className="h-4 w-4" />
            Active Research
          </div>
          <h1 className="text-5xl font-extrabold tracking-tighter text-foreground/90">Library</h1>
          <p className="text-muted-foreground text-lg max-w-md">
            Track and discover the forefront of academic research with precision.
          </p>
        </div>
        <div className="flex items-center gap-4 relative z-10 px-6">
          <Tabs defaultValue="grid" onValueChange={(v) => {
            setView(v as 'grid' | 'table');
            toast.info(`Switched to ${v} view`);
          }} className="glass rounded-xl p-1">
            <TabsList className="bg-transparent border-none">
              <TabsTrigger value="grid" className="data-[state=active]:bg-primary data-[state=active]:text-primary-foreground rounded-lg px-4 gap-2 transition-all">
                <LayoutGrid className="h-4 w-4" />
                Grid
              </TabsTrigger>
              <TabsTrigger value="table" className="data-[state=active]:bg-primary data-[state=active]:text-primary-foreground rounded-lg px-4 gap-2 transition-all">
                <List className="h-4 w-4" />
                Table
              </TabsTrigger>
            </TabsList>
          </Tabs>
          <AddPaperDialog onSuccessAction={fetchPapers} />
        </div>
      </header>



      <div className="flex flex-col md:flex-row items-center justify-between gap-6 pt-4">
        <div className="relative w-full md:max-w-md group">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground/50 group-focus-within:text-primary transition-all duration-300" />
          <Input
            placeholder="Search your library (⌘K)"
            className="pl-12 py-7 glass border-border/20 rounded-2xl focus-visible:ring-primary/20 transition-all text-base focus-visible:border-primary/50"
            value={searchQuery}
            onChange={(e) => {
              setSearchQuery(e.target.value);
              if (e.target.value.length > 2) handleSearch();
            }}
          />
        </div>
        <div className="flex items-center gap-3 w-full md:w-auto">
          <Sheet>
            <SheetTrigger asChild>
              <motion.div whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }} className="w-full md:w-auto">
                <Button
                  variant="outline"
                  className="py-7 px-8 glass border-border/20 rounded-2xl gap-3 font-semibold hover:bg-primary/5 transition-all w-full md:w-auto"
                >
                  <Filter className="h-4 w-4" />
                  Advanced Filter
                  {(selectedStages.length + selectedDomains.length + selectedImpacts.length > 0 || dateFilter !== 'all') && (
                    <Badge variant="secondary" className="ml-2 bg-primary/10 text-primary border-none">
                      {selectedStages.length + selectedDomains.length + selectedImpacts.length + (dateFilter !== 'all' ? 1 : 0)}
                    </Badge>
                  )}
                </Button>
              </motion.div>
            </SheetTrigger>
            <SheetContent className="glass border-l-border/10 w-[400px] sm:w-[540px]">
              <SheetHeader>
                <SheetTitle className="text-2xl font-bold flex items-center gap-2">
                  <SlidersHorizontal className="h-5 w-5 text-primary" />
                  Advanced Filters
                </SheetTitle>
                <SheetDescription>
                  Refine your library view by reading stage, domain, and impact.
                </SheetDescription>
              </SheetHeader>

              <div className="py-8 space-y-8">
                {/* Date Filter */}
                <div className="space-y-4">
                  <h4 className="text-sm font-bold uppercase tracking-widest text-muted-foreground/60 flex items-center gap-2">
                    <Calendar className="h-4 w-4" /> Date Added
                  </h4>
                  <div className="flex flex-wrap gap-2">
                    {['all', 'week', 'month', '3months'].map((f) => (
                      <Badge
                        key={f}
                        variant={dateFilter === f ? 'default' : 'outline'}
                        className={`cursor-pointer py-2 px-4 rounded-lg transition-all ${dateFilter === f ? 'bg-primary text-primary-foreground shadow-lg shadow-primary/20' : 'hover:bg-primary/5'}`}
                        onClick={() => setDateFilter(f as any)}
                      >
                        {f === 'all' ? 'All Time' : f === 'week' ? 'This Week' : f === 'month' ? 'This Month' : 'Last 3 Months'}
                      </Badge>
                    ))}
                  </div>
                </div>

                <Separator className="bg-border/10" />

                {/* Reading Stage */}
                <div className="space-y-4">
                  <h4 className="text-sm font-bold uppercase tracking-widest text-muted-foreground/60 flex items-center gap-2">
                    <CheckCircle2 className="h-4 w-4" /> Reading Stage
                  </h4>
                  <div className="grid grid-cols-2 gap-3">
                    {['ABSTRACT_READ', 'INTRODUCTION_DONE', 'METHODOLOGY_DONE', 'RESULTS_ANALYZED', 'FULLY_READ', 'NOTES_COMPLETED'].map((s) => (
                      <div key={s} className="flex items-center space-x-2">
                        <Checkbox
                          id={`stage-${s}`}
                          checked={selectedStages.includes(s)}
                          onCheckedChange={(checked) => {
                            setSelectedStages(checked ? [...selectedStages, s] : selectedStages.filter(x => x !== s))
                          }}
                        />
                        <label htmlFor={`stage-${s}`} className="text-sm font-medium leading-none cursor-pointer hover:text-primary transition-colors">
                          {s.replace('_', ' ').toLowerCase().replace(/\b\w/g, l => l.toUpperCase())}
                        </label>
                      </div>
                    ))}
                  </div>
                </div>

                <Separator className="bg-border/10" />

                {/* Domain */}
                <div className="space-y-4">
                  <h4 className="text-sm font-bold uppercase tracking-widest text-muted-foreground/60 flex items-center gap-2">
                    <FlaskConical className="h-4 w-4" /> Research Domain
                  </h4>
                  <div className="grid grid-cols-2 gap-3">
                    {['Computer Science', 'Biology', 'Physics', 'Chemistry', 'Mathematics', 'Social Sciences'].map((d) => (
                      <div key={d} className="flex items-center space-x-2">
                        <Checkbox
                          id={`domain-${d}`}
                          checked={selectedDomains.includes(d)}
                          onCheckedChange={(checked) => {
                            setSelectedDomains(checked ? [...selectedDomains, d] : selectedDomains.filter(x => x !== d))
                          }}
                        />
                        <label htmlFor={`domain-${d}`} className="text-sm font-medium leading-none cursor-pointer hover:text-primary transition-colors">
                          {d}
                        </label>
                      </div>
                    ))}
                  </div>
                </div>

                <Separator className="bg-border/10" />

                {/* Impact */}
                <div className="space-y-4">
                  <h4 className="text-sm font-bold uppercase tracking-widest text-muted-foreground/60 flex items-center gap-2">
                    <Zap className="h-4 w-4" /> Impact Score
                  </h4>
                  <div className="grid grid-cols-2 gap-3">
                    {['HIGH_IMPACT', 'MEDIUM_IMPACT', 'LOW_IMPACT', 'UNKNOWN'].map((i) => (
                      <div key={i} className="flex items-center space-x-2">
                        <Checkbox
                          id={`impact-${i}`}
                          checked={selectedImpacts.includes(i)}
                          onCheckedChange={(checked) => {
                            setSelectedImpacts(checked ? [...selectedImpacts, i] : selectedImpacts.filter(x => x !== i))
                          }}
                        />
                        <label htmlFor={`impact-${i}`} className="text-sm font-medium leading-none cursor-pointer hover:text-primary transition-colors text-xs">
                          {i.replace('_', ' ').toLowerCase().replace(/\b\w/g, l => l.toUpperCase())}
                        </label>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              <SheetFooter className="absolute bottom-0 left-0 right-0 p-8 glass border-t border-border/10">
                <Button
                  className="w-full py-6 rounded-xl shadow-lg shadow-primary/20"
                  onClick={() => {
                    setSelectedStages([])
                    setSelectedDomains([])
                    setSelectedImpacts([])
                    setDateFilter('all')
                    toast.success("Filters cleared")
                  }}
                  variant="outline"
                >
                  Reset All Filters
                </Button>
              </SheetFooter>
            </SheetContent>
          </Sheet>
        </div>
      </div>

      <ErrorBoundary>
        <AnimatePresence mode="wait">
          {isLoading ? (
            <motion.div
              key="skeleton"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
            >
              <LibrarySkeleton />
            </motion.div>
          ) : filteredPapers.length === 0 ? (
            <motion.div
              key="empty"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
            >
              <EmptyState
                title={searchQuery ? "No matches found" : "Your library is empty"}
                description={searchQuery ? `We couldn't find any papers matching "${searchQuery}". Try a different search term.` : "Start your research journey by adding your first academic paper to the collection."}
                actionLabel={searchQuery ? "Clear Search" : "Add Your First Paper"}
                onAction={() => searchQuery ? setSearchQuery('') : document.getElementById('add-paper-trigger')?.click()}
              />
            </motion.div>
          ) : view === 'grid' ? (
            <motion.section
              key="grid"
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 20 }}
              transition={{ duration: 0.4, ease: "easeOut" }}
              className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8"
            >
              {filteredPapers.map((paper, index) => (
                <motion.div
                  key={paper.id}
                  initial={{ opacity: 0, y: 30 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{
                    duration: 0.6,
                    delay: index * 0.1,
                    ease: [0.21, 0.47, 0.32, 0.98]
                  }}
                >
                  <HoverCard openDelay={500}>
                    <HoverCardTrigger asChild>
                      <motion.div
                        whileTap={{ scale: 0.98 }}
                        onClick={() => toast.info(`Opening ${paper.title}`)}
                      >
                        <Card className="group glass hover:bg-card/60 transition-all duration-500 border-border/40 overflow-hidden relative cursor-pointer outline-none focus-visible:ring-2 focus-visible:ring-primary shadow-sm hover:shadow-2xl hover:shadow-primary/5">
                          <div className="absolute inset-0 bg-gradient-to-br from-primary/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
                          <CardHeader className="pb-4 relative z-10">
                            <div className="flex justify-between items-start mb-4">
                              <Badge
                                variant="secondary"
                                className="font-semibold px-3 py-0.5 bg-primary/10 text-primary border-none text-[10px] tracking-wider uppercase"
                              >
                                {paper.status.replace('_', ' ')}
                              </Badge>
                              <Button
                                variant="ghost"
                                size="icon"
                                className="h-8 w-8 opacity-0 group-hover:opacity-100 transition-all duration-300 hover:bg-primary/10"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  toast('Options opened for ' + paper.title);
                                }}
                              >
                                <MoreVertical className="h-4 w-4" />
                              </Button>
                            </div>
                            <CardTitle className="text-2xl font-bold leading-tight group-hover:text-primary transition-colors duration-300 line-clamp-2 tracking-tight">
                              {paper.title}
                            </CardTitle>
                          </CardHeader>
                          <CardContent className="pb-8 relative z-10">
                            <p className="text-sm font-medium text-muted-foreground/80 mb-6 flex items-center gap-2">
                              <span className="h-px w-4 bg-border" />
                              {paper.authors} • {paper.publishedDate ? new Date(paper.publishedDate).getFullYear() : 'N/A'}
                            </p>
                            <div className="space-y-2">
                              <div className="flex justify-between text-[11px] font-bold text-muted-foreground/60 uppercase tracking-widest">
                                <span>Progress</span>
                                <span className="flex items-center">
                                  <NumberTicker value={paper.progress} />%
                                </span>
                              </div>
                              <div className="w-full bg-secondary/30 h-1.5 rounded-full overflow-hidden">
                                <motion.div
                                  initial={{ width: 0 }}
                                  animate={{ width: `${paper.progress}%` }}
                                  transition={{ duration: 1, delay: 0.5, ease: "circOut" }}
                                  className="bg-primary h-full shadow-[0_0_10px_rgba(var(--primary),0.5)]"
                                />
                              </div>
                            </div>
                          </CardContent>
                          <CardFooter className="pt-0 flex justify-between text-[11px] text-muted-foreground/50 font-bold uppercase tracking-widest bg-muted/5 px-6 py-5 relative z-10">
                            <div className="flex items-center gap-2">
                              <BookOpen className="h-3.5 w-3.5" />
                              {paper.status === 'COMPLETED' ? 'Finished' : paper.status === 'READING' ? 'Reading Now' : 'Queue'}
                            </div>
                            <div className="flex items-center gap-2">
                              <Clock className="h-3.5 w-3.5" />
                              Added {formatDistanceToNow(new Date(paper.createdAt), { addSuffix: true })}
                            </div>
                          </CardFooter>
                        </Card>
                      </motion.div>
                    </HoverCardTrigger>
                    <HoverCardContent className="w-96 glass border-border/20 p-6">
                      <div className="space-y-4">
                        <h4 className="font-bold text-lg leading-tight">{paper.title}</h4>
                        <p className="text-sm text-muted-foreground leading-relaxed">
                          {paper.abstract}
                        </p>
                        <div className="flex items-center pt-2">
                          <Calendar className="mr-2 h-4 w-4 opacity-70" />{" "}
                          <span className="text-xs text-muted-foreground">
                            Published {paper.publishedDate ? new Date(paper.publishedDate).getFullYear() : 'N/A'}
                          </span>
                        </div>
                      </div>
                    </HoverCardContent>
                  </HoverCard>
                </motion.div>
              ))}
            </motion.section>
          ) : (
            <motion.div
              key="table"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              transition={{ duration: 0.4, ease: "easeOut" }}
              className="glass rounded-2xl overflow-hidden border-border/20"
            >
              <Table>
                <TableHeader className="bg-muted/30">
                  <TableRow className="hover:bg-transparent border-border/20">
                    <TableHead className="w-[400px] h-14 font-bold uppercase text-[10px] tracking-widest px-8">Paper Details</TableHead>
                    <TableHead className="h-14 font-bold uppercase text-[10px] tracking-widest">Authors</TableHead>
                    <TableHead className="h-14 font-bold uppercase text-[10px] tracking-widest">Status</TableHead>
                    <TableHead className="h-14 font-bold uppercase text-[10px] tracking-widest">Progress</TableHead>
                    <TableHead className="h-14 text-right pr-8 font-bold uppercase text-[10px] tracking-widest">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredPapers.map((paper) => (
                    <TableRow key={paper.id} className="hover:bg-primary/5 border-border/10 transition-colors group">
                      <TableCell className="py-6 px-8">
                        <div className="flex items-center gap-4">
                          <div className="h-10 w-10 rounded-lg bg-primary/10 flex items-center justify-center shrink-0">
                            <BookOpen className="h-5 w-5 text-primary" />
                          </div>
                          <div className="min-w-0">
                            <p className="font-bold text-base truncate tracking-tight">{paper.title}</p>
                            <p className="text-sm text-muted-foreground/60">{paper.publishedDate ? new Date(paper.publishedDate).getFullYear() : 'N/A'}</p>
                          </div>
                        </div>
                      </TableCell>
                      <TableCell className="font-semibold text-muted-foreground/80">{paper.authors}</TableCell>
                      <TableCell>
                        <Badge variant="outline" className="font-bold text-[10px] tracking-widest uppercase py-0 px-3 bg-secondary/50 border-border/20">
                          {paper.status}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center gap-3">
                          <div className="w-24 bg-secondary h-1.5 rounded-full overflow-hidden">
                            <div className="bg-primary h-full" style={{ width: `${paper.progress}%` }} />
                          </div>
                          <span className="text-xs font-bold text-muted-foreground/60">{paper.progress}%</span>
                        </div>
                      </TableCell>
                      <TableCell className="text-right pr-8">
                        <Button
                          variant="ghost"
                          size="icon"
                          className="hover:bg-primary/10 transition-colors"
                          onClick={() => handleDelete(paper.id)}
                        >
                          <MoreVertical className="h-4 w-4" />
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </motion.div>
          )}
        </AnimatePresence>
      </ErrorBoundary>
    </div>
  )
}
