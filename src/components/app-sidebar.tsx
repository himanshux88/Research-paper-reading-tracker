'use client'

import * as React from 'react'
import {
    BookOpen,
    LayoutDashboard,
    Library,
    Settings,
    Compass,
    TrendingUp,
} from 'lucide-react'
import { toast } from 'sonner'

import {
    Sidebar,
    SidebarContent,
    SidebarFooter,
    SidebarHeader,
    SidebarMenu,
    SidebarMenuButton,
    SidebarMenuItem,
    SidebarGroup,
    SidebarGroupLabel,
    SidebarGroupContent,
} from '@/components/ui/sidebar'

const items = [
    {
        title: 'Library',
        url: '/',
        icon: Library,
    },
    {
        title: 'Analytics',
        url: '/analytics',
        icon: TrendingUp,
    },
]

export function AppSidebar() {
    return (
        <Sidebar variant="inset" collapsible="icon" className="glass border-r-0">
            <SidebarHeader className="pt-10 px-6">
                <div className="flex items-center gap-4">
                    <div className="h-10 w-10 rounded-xl bg-primary flex items-center justify-center shadow-lg shadow-primary/20">
                        <BookOpen className="h-6 w-6 text-primary-foreground" />
                    </div>
                    <span className="font-bold text-xl tracking-tight group-data-[collapsible=icon]:hidden">
                        ResearchOS
                    </span>
                </div>
            </SidebarHeader>
            <SidebarContent className="px-4 mt-8">
                <SidebarGroup>
                    <SidebarGroupLabel className="px-4 mb-4 font-bold text-muted-foreground/40 uppercase text-[10px] tracking-[0.2em]">
                        Navigation
                    </SidebarGroupLabel>
                    <SidebarGroupContent>
                        <SidebarMenu className="gap-2">
                            {items.map((item) => (
                                <SidebarMenuItem key={item.title}>
                                    <SidebarMenuButton asChild tooltip={item.title} className="py-7 px-4 hover:bg-primary/5 transition-all duration-300 rounded-xl group/item">
                                        <a href={item.url} className="flex items-center gap-4">
                                            <item.icon className="h-5 w-5 text-muted-foreground/60 group-hover/item:text-primary transition-colors" />
                                            <span className="font-semibold text-base group-hover/item:text-primary transition-colors">{item.title}</span>
                                        </a>
                                    </SidebarMenuButton>
                                </SidebarMenuItem>
                            ))}
                        </SidebarMenu>
                    </SidebarGroupContent>
                </SidebarGroup>
            </SidebarContent>
            <SidebarFooter className="p-6 border-t border-border/20">
                <SidebarMenu>
                    <SidebarMenuItem>
                        <SidebarMenuButton
                            className="w-full justify-start gap-4 py-7 px-4 hover:bg-primary/5 transition-all duration-300 rounded-xl"
                            onClick={() => toast.info("Settings module coming soon")}
                        >
                            <Settings className="h-5 w-5 text-muted-foreground/60" />
                            <span className="font-semibold text-base">Settings</span>
                        </SidebarMenuButton>
                    </SidebarMenuItem>
                </SidebarMenu>
            </SidebarFooter>
        </Sidebar>
    )
}
