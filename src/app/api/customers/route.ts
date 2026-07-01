import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(request: NextRequest) {
    try {
        const { searchParams } = new URL(request.url);
        const search = searchParams.get("search") || "";

        const where: Record<string, unknown> = {};
        if (search) {
            where.OR = [
                { name: { contains: search, mode: "insensitive" } },
                { phone: { contains: search } },
            ];
        }

        const customers = await prisma.customer.findMany({
            where,
            include: { bookings: { orderBy: { createdAt: "desc" }, take: 5, include: { room: true } } },
            orderBy: { createdAt: "desc" },
        });

        return NextResponse.json(customers);
    } catch (error) {
        console.error("GET customers error:", error);
        return NextResponse.json({ error: "Internal server error" }, { status: 500 });
    }
}

export async function POST(request: NextRequest) {
    try {
        const body = await request.json();
        const { name, phone, email, note } = body;

        if (!name || !phone) {
            return NextResponse.json({ error: "กรุณากรอกชื่อและเบอร์โทร" }, { status: 400 });
        }

        // Check if customer exists
        const existing = await prisma.customer.findUnique({ where: { phone } });
        if (existing) {
            return NextResponse.json({ error: "เบอร์โทรนี้มีอยู่แล้ว" }, { status: 409 });
        }

        const customer = await prisma.customer.create({
            data: { name, phone, email: email || null, note: note || null },
        });

        return NextResponse.json(customer, { status: 201 });
    } catch (error) {
        console.error("POST customer error:", error);
        return NextResponse.json({ error: "Internal server error" }, { status: 500 });
    }
}
