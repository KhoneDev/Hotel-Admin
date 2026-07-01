import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET() {
    try {
        const promotions = await prisma.promotion.findMany({
            orderBy: { createdAt: "desc" },
        });
        return NextResponse.json(promotions);
    } catch (error) {
        console.error("GET promotions error:", error);
        return NextResponse.json({ error: "Internal server error" }, { status: 500 });
    }
}

export async function POST(request: NextRequest) {
    try {
        const body = await request.json();
        const { name, discountType, discountValue, minVisits, tier, startDate, endDate } = body;

        if (!name || !discountType || !discountValue || !startDate || !endDate) {
            return NextResponse.json({ error: "กรุณากรอกข้อมูลให้ครบ" }, { status: 400 });
        }

        const promotion = await prisma.promotion.create({
            data: {
                name,
                discountType,
                discountValue: parseFloat(discountValue),
                minVisits: parseInt(minVisits || "0"),
                tier: tier || null,
                startDate: new Date(startDate),
                endDate: new Date(endDate),
            },
        });

        return NextResponse.json(promotion, { status: 201 });
    } catch (error) {
        console.error("POST promotion error:", error);
        return NextResponse.json({ error: "Internal server error" }, { status: 500 });
    }
}
