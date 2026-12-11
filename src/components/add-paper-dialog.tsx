'use client'

import React from 'react'
import { Plus } from 'lucide-react'
import { Button } from '@/components/ui/button'
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
} from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select"
import { ScrollArea } from '@/components/ui/scroll-area'

import { createPaper } from '@/app/actions/papers'
import { toast } from 'sonner'

export function AddPaperDialog({ onSuccessAction }: { onSuccessAction?: () => void }) {
    const [open, setOpen] = React.useState(false)
    const [loading, setLoading] = React.useState(false)
    const [title, setTitle] = React.useState('')
    const [authors, setAuthors] = React.useState('')
    const [abstract, setAbstract] = React.useState('')
    const [url, setUrl] = React.useState('')
    const [domain, setDomain] = React.useState('Computer Science')
    const [status, setStatus] = React.useState('ABSTRACT_READ')
    const [citations, setCitations] = React.useState('0')
    const [impactScore, setImpactScore] = React.useState('UNKNOWN')
    const [dateAdded, setDateAdded] = React.useState(new Date().toISOString().split('T')[0])

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault()
        setLoading(true)
        try {
            const res = await createPaper({
                title,
                authors,
                abstract,
                url,
                domain,
                status,
                citations: parseInt(citations) || 0,
                impactScore,
                dateAdded,
                userId: 'dev-user-id'
            })

            if (res.success) {
                toast.success('Paper added to library')
                setOpen(false)
                setTitle('')
                setAuthors('')
                setAbstract('')
                setUrl('')
                setDomain('Computer Science')
                setStatus('ABSTRACT_READ')
                setCitations('0')
                setImpactScore('UNKNOWN')
                if (onSuccessAction) onSuccessAction()
            } else {
                toast.error(res.error || 'Failed to add paper')
            }
        } catch (error) {
            toast.error('An unexpected error occurred')
        } finally {
            setLoading(false)
        }
    }

    return (
        <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild>
                <Button id="add-paper-trigger" className="py-6 px-6 gap-2">
                    <Plus className="h-4 w-4" />
                    Add Paper
                </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-[600px] h-[90vh] bg-card border-border/50 flex flex-col p-0 overflow-hidden">
                <form onSubmit={handleSubmit} className="flex flex-col h-full overflow-hidden">
                    <DialogHeader className="px-6 pt-6 flex-shrink-0">
                        <DialogTitle className="text-2xl font-bold tracking-tight">Add New Paper</DialogTitle>
                        <DialogDescription className="text-muted-foreground">
                            Enter the details of the research paper you want to track.
                        </DialogDescription>
                    </DialogHeader>
                    <div className="flex-1 overflow-y-auto px-6 py-6 minimal-scrollbar">
                        <div className="grid gap-6">
                            <div className="grid gap-2">
                                <Label htmlFor="title" className="text-sm font-medium">Paper Title</Label>
                                <Input
                                    id="title"
                                    placeholder="e.g. Attention Is All You Need"
                                    className="py-6 bg-secondary/30"
                                    value={title}
                                    onChange={(e) => setTitle(e.target.value)}
                                    required
                                />
                            </div>
                            <div className="grid gap-2">
                                <Label htmlFor="authors" className="text-sm font-medium">Authors</Label>
                                <Input
                                    id="authors"
                                    placeholder="e.g. Vaswani et al."
                                    className="py-6 bg-secondary/30"
                                    value={authors}
                                    onChange={(e) => setAuthors(e.target.value)}
                                />
                            </div>
                            <div className="grid gap-2">
                                <Label htmlFor="url" className="text-sm font-medium">Paper URL (arXiv, DOI, etc.)</Label>
                                <Input
                                    id="url"
                                    placeholder="https://arxiv.org/abs/..."
                                    className="py-6 bg-secondary/30"
                                    value={url}
                                    onChange={(e) => setUrl(e.target.value)}
                                />
                            </div>
                            <div className="grid grid-cols-2 gap-4">
                                <div className="grid gap-2">
                                    <Label htmlFor="domain" className="text-sm font-medium">Research Domain</Label>
                                    <Select value={domain} onValueChange={setDomain}>
                                        <SelectTrigger className="bg-secondary/30">
                                            <SelectValue placeholder="Select domain" />
                                        </SelectTrigger>
                                        <SelectContent>
                                            <SelectItem value="Computer Science">Computer Science</SelectItem>
                                            <SelectItem value="Biology">Biology</SelectItem>
                                            <SelectItem value="Physics">Physics</SelectItem>
                                            <SelectItem value="Chemistry">Chemistry</SelectItem>
                                            <SelectItem value="Mathematics">Mathematics</SelectItem>
                                            <SelectItem value="Social Sciences">Social Sciences</SelectItem>
                                        </SelectContent>
                                    </Select>
                                </div>
                                <div className="grid gap-2">
                                    <Label htmlFor="status" className="text-sm font-medium">Reading Stage</Label>
                                    <Select value={status} onValueChange={setStatus}>
                                        <SelectTrigger className="bg-secondary/30">
                                            <SelectValue placeholder="Select stage" />
                                        </SelectTrigger>
                                        <SelectContent>
                                            <SelectItem value="ABSTRACT_READ">Abstract Read</SelectItem>
                                            <SelectItem value="INTRODUCTION_DONE">Introduction Done</SelectItem>
                                            <SelectItem value="METHODOLOGY_DONE">Methodology Done</SelectItem>
                                            <SelectItem value="RESULTS_ANALYZED">Results Analyzed</SelectItem>
                                            <SelectItem value="FULLY_READ">Fully Read</SelectItem>
                                            <SelectItem value="NOTES_COMPLETED">Notes Completed</SelectItem>
                                        </SelectContent>
                                    </Select>
                                </div>
                            </div>

                            <div className="grid grid-cols-2 gap-4">
                                <div className="grid gap-2">
                                    <Label htmlFor="citations" className="text-sm font-medium">Citation Count</Label>
                                    <Input
                                        id="citations"
                                        type="number"
                                        className="bg-secondary/30"
                                        value={citations}
                                        onChange={(e) => setCitations(e.target.value)}
                                    />
                                </div>
                                <div className="grid gap-2">
                                    <Label htmlFor="impact" className="text-sm font-medium">Impact Score</Label>
                                    <Select value={impactScore} onValueChange={setImpactScore}>
                                        <SelectTrigger className="bg-secondary/30">
                                            <SelectValue placeholder="Select impact" />
                                        </SelectTrigger>
                                        <SelectContent>
                                            <SelectItem value="HIGH_IMPACT">High Impact</SelectItem>
                                            <SelectItem value="MEDIUM_IMPACT">Medium Impact</SelectItem>
                                            <SelectItem value="LOW_IMPACT">Low Impact</SelectItem>
                                            <SelectItem value="UNKNOWN">Unknown</SelectItem>
                                        </SelectContent>
                                    </Select>
                                </div>
                            </div>

                            <div className="grid gap-2">
                                <Label htmlFor="dateAdded" className="text-sm font-medium">Date Added</Label>
                                <Input
                                    id="dateAdded"
                                    type="date"
                                    className="bg-secondary/30"
                                    value={dateAdded}
                                    onChange={(e) => setDateAdded(e.target.value)}
                                />
                            </div>

                            <div className="grid gap-2">
                                <Label htmlFor="abstract" className="text-sm font-medium">Abstract / Notes</Label>
                                <Input
                                    id="abstract"
                                    placeholder="Brief summary of the paper..."
                                    className="py-6 bg-secondary/30"
                                    value={abstract}
                                    onChange={(e) => setAbstract(e.target.value)}
                                />
                            </div>
                        </div>
                    </div>
                    <DialogFooter className="px-6 pb-6 pt-4 flex-shrink-0">
                        <Button type="submit" className="w-full py-6 text-lg font-semibold" disabled={loading}>
                            {loading ? 'Adding...' : 'Save to Library'}
                        </Button>
                    </DialogFooter>
                </form>
            </DialogContent>
        </Dialog>
    )
}
