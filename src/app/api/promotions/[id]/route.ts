import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function DELETE(
    request: NextRequest,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        const { id } = await params;
        await prisma.promotion.delete({ where: { id } });
        return NextResponse.json({ success: true });
    } catch (error) {
        console.error("DELETE promotion error:", error);
        return NextResponse.json({ error: "Internal server error" }, { status: 500 });
    }
}

export async function PUT(
    request: NextRequest,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        const { id } = await params;
        const body = await request.json();

        const promotion = await prisma.promotion.update({
            where: { id },
            data: {
                ...(body.name && { name: body.name }),
                ...(body.discountType && { discountType: body.discountType }),
                ...(body.discountValue && { discountValue: parseFloat(body.discountValue) }),
                ...(body.minVisits !== undefined && { minVisits: parseInt(body.minVisits) }),
                ...(body.tier !== undefined && { tier: body.tier || null }),
                ...(typeof body.isActive === "boolean" && { isActive: body.isActive }),
                ...(body.startDate && { startDate: new Date(body.startDate) }),
                ...(body.endDate && { endDate: new Date(body.endDate) }),
            },
        });

        return NextResponse.json(promotion);
    } catch (error) {
        console.error("PUT promotion error:", error);
        return NextResponse.json({ error: "Internal server error" }, { status: 500 });
    }
}
