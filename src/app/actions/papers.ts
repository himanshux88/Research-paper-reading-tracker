'use server'

import prisma from '@/lib/prisma'
import { PaperStatus } from '@prisma/client'
import { revalidatePath } from 'next/cache'
import { z } from 'zod'

const PaperSchema = z.object({
    title: z.string().min(1, "Title is required").max(200),
    authors: z.string().max(200).optional().nullable(),
    abstract: z.string().max(2000).optional().nullable(),
    url: z.string().url("Invalid URL").optional().or(z.literal("")).nullable(),
    domain: z.enum(["Computer Science", "Biology", "Physics", "Chemistry", "Mathematics", "Social Sciences"]),
    status: z.enum(["ABSTRACT_READ", "INTRODUCTION_DONE", "METHODOLOGY_DONE", "RESULTS_ANALYZED", "FULLY_READ", "NOTES_COMPLETED"]),
    citations: z.number().int().min(0).default(0),
    impactScore: z.enum(["HIGH_IMPACT", "MEDIUM_IMPACT", "LOW_IMPACT", "UNKNOWN"]),
    dateAdded: z.string().optional().nullable(),
    userId: z.string(),
})

export type PaperSchemaType = z.infer<typeof PaperSchema>

export type ActionResponse<T = any> = {
    success: boolean
    data?: T
    error?: string
}

export async function getPapers(): Promise<ActionResponse> {
    try {
        const papers = await prisma.paper.findMany({
            orderBy: { createdAt: 'desc' },
            include: { collections: true }
        })
        return { success: true, data: papers }
    } catch (error) {
        console.error("Detailed Fetch Papers Error:", error)
        return {
            success: false,
            error: error instanceof Error ? `Database Error: ${error.message}` : "Failed to retrieve library papers"
        }
    }
}

export async function createPaper(rawData: any): Promise<ActionResponse> {
    try {
        const validated = PaperSchema.parse(rawData)

        const userId = validated.userId || 'dev-user-id'

        // Ensure the dev user exists - split to avoid transaction state issues
        const existingUser = await prisma.user.findUnique({
            where: { id: userId }
        })

        if (!existingUser) {
            await prisma.user.create({
                data: {
                    id: userId,
                    email: 'dev@example.com',
                    name: 'Dev User'
                }
            })
        }

        const paper = await prisma.paper.create({
            data: {
                title: validated.title,
                authors: validated.authors,
                abstract: validated.abstract,
                url: validated.url || null,
                domain: validated.domain,
                status: validated.status as any,
                citations: validated.citations,
                impactScore: validated.impactScore as any,
                userId: userId,
                createdAt: validated.dateAdded ? new Date(validated.dateAdded) : new Date(),
            },
        })

        revalidatePath('/')
        return { success: true, data: paper }
    } catch (error) {
        if (error instanceof z.ZodError) {
            return { success: false, error: "Validation Error: " + error.issues[0].message }
        }
        console.error("Critical paper creation error:", error)
        return {
            success: false,
            error: error instanceof Error ? `Server error: ${error.message}` : "Database connection failed. Please restart your dev server."
        }
    }
}

export async function updatePaperStatus(id: string, status: PaperStatus): Promise<ActionResponse> {
    try {
        const paper = await prisma.paper.update({
            where: { id },
            data: { status },
        })
        revalidatePath('/')
        return { success: true, data: paper }
    } catch (error) {
        console.error("Update status error:", error)
        return { success: false, error: "Failed to update reading status" }
    }
}

export async function deletePaper(id: string): Promise<ActionResponse> {
    try {
        await prisma.paper.delete({
            where: { id },
        })
        revalidatePath('/')
        return { success: true }
    } catch (error) {
        console.error("Delete paper error:", error)
        return { success: false, error: "Error removing paper from library" }
    }
}
