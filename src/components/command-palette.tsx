'use client'

import React, { useEffect, useState } from 'react'
import {
    Calculator,
    Calendar,
    CreditCard,
    Settings,
    User,
    Search,
    BookOpen,
    Plus,
    Library,
    BarChart3,
} from 'lucide-react'

import {
    CommandDialog,
    CommandEmpty,
    CommandGroup,
    CommandInput,
    CommandItem,
    CommandList,
    CommandSeparator,
    CommandShortcut,
} from '@/components/ui/command'

export function LibraryCommandPalette() {
    const [open, setOpen] = useState(false)

    useEffect(() => {
        const down = (e: KeyboardEvent) => {
            if (e.key === 'k' && (e.metaKey || e.ctrlKey)) {
                e.preventDefault()
                setOpen((open) => !open)
            }
        }

        document.addEventListener('keydown', down)
        return () => document.removeEventListener('keydown', down)
    }, [])

    return (
        <>
            <div
                className="fixed bottom-8 right-8 z-50 md:hidden"
                onClick={() => setOpen(true)}
            >
                <button className="h-12 w-12 rounded-full bg-primary text-primary-foreground shadow-2xl flex items-center justify-center">
                    <Search className="h-6 w-6" />
                </button>
            </div>

            <CommandDialog open={open} onOpenChange={setOpen}>
                <CommandInput placeholder="Type a command or search papers..." />
                <CommandList className="max-h-[300px] overflow-y-auto">
                    <CommandEmpty>No results found.</CommandEmpty>
                    <CommandGroup heading="Quick Actions">
                        <CommandItem>
                            <Plus className="mr-2 h-4 w-4" />
                            <span>Add New Paper</span>
                            <CommandShortcut>⌘N</CommandShortcut>
                        </CommandItem>
                        <CommandItem>
                            <Library className="mr-2 h-4 w-4" />
                            <span>View Library</span>
                            <CommandShortcut>⌘L</CommandShortcut>
                        </CommandItem>
                        <CommandItem>
                            <BarChart3 className="mr-2 h-4 w-4" />
                            <span>Analytics</span>
                            <CommandShortcut>⌘A</CommandShortcut>
                        </CommandItem>
                    </CommandGroup>
                    <CommandSeparator />
                    <CommandGroup heading="Papers">
                        <CommandItem>
                            <BookOpen className="mr-2 h-4 w-4" />
                            <span>Attention Is All You Need</span>
                        </CommandItem>
                        <CommandItem>
                            <BookOpen className="mr-2 h-4 w-4" />
                            <span>Large Language Models are Zero-Shot Reasoners</span>
                        </CommandItem>
                        <CommandItem>
                            <BookOpen className="mr-2 h-4 w-4" />
                            <span>An Image is Worth 16x16 Words</span>
                        </CommandItem>
                    </CommandGroup>
                    <CommandSeparator />
                    <CommandGroup heading="Settings">
                        <CommandItem>
                            <User className="mr-2 h-4 w-4" />
                            <span>Profile</span>
                            <CommandShortcut>⌘P</CommandShortcut>
                        </CommandItem>
                        <CommandItem>
                            <Settings className="mr-2 h-4 w-4" />
                            <span>Settings</span>
                            <CommandShortcut>⌘S</CommandShortcut>
                        </CommandItem>
                    </CommandGroup>
                </CommandList>
            </CommandDialog>
        </>
    )
}
