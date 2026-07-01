import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(request: NextRequest) {
    try {
        const { searchParams } = new URL(request.url);
        const search = searchParams.get("search") || "";
        const category = searchParams.get("category") || "";

        const where: Record<string, unknown> = {};
        if (search) {
            where.OR = [
                { title: { contains: search, mode: "insensitive" } },
                { description: { contains: search, mode: "insensitive" } },
            ];
        }
        if (category) where.category = category;

        const expenses = await prisma.expense.findMany({
            where,
            orderBy: { date: "desc" },
        });

        return NextResponse.json(expenses);
    } catch (error) {
        console.error("Fetch expenses error:", error);
        return NextResponse.json(
            { error: "Internal server error" },
            { status: 500 }
        );
    }
}

export async function POST(request: NextRequest) {
    try {
        const body = await request.json();
        const { title, category, amount, description, date } = body;

        if (!title || !category || !amount || !date) {
            return NextResponse.json(
                { error: "กรุณากรอกข้อมูลให้ครบ" },
                { status: 400 }
            );
        }

        const expense = await prisma.expense.create({
            data: {
                title,
                category,
                amount: parseFloat(amount),
                description: description || null,
                date: new Date(date),
            },
        });

        return NextResponse.json(expense, { status: 201 });
    } catch (error) {
        console.error("Create expense error:", error);
        return NextResponse.json(
            { error: "Internal server error" },
            { status: 500 }
        );
    }
}
