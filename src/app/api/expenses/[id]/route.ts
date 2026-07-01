import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function PUT(
    request: NextRequest,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        const { id } = await params;
        const body = await request.json();

        const existing = await prisma.expense.findUnique({ where: { id } });
        if (!existing) {
            return NextResponse.json(
                { error: "ไม่พบค่าใช้จ่าย" },
                { status: 404 }
            );
        }

        const expense = await prisma.expense.update({
            where: { id },
            data: {
                ...(body.title && { title: body.title }),
                ...(body.category && { category: body.category }),
                ...(body.amount && { amount: parseFloat(body.amount) }),
                ...(body.description !== undefined && { description: body.description }),
                ...(body.date && { date: new Date(body.date) }),
            },
        });

        return NextResponse.json(expense);
    } catch (error) {
        console.error("Update expense error:", error);
        return NextResponse.json(
            { error: "Internal server error" },
            { status: 500 }
        );
    }
}

export async function DELETE(
    request: NextRequest,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        const { id } = await params;
        await prisma.expense.delete({ where: { id } });
        return NextResponse.json({ success: true });
    } catch (error) {
        console.error("Delete expense error:", error);
        return NextResponse.json(
            { error: "Internal server error" },
            { status: 500 }
        );
    }
}
