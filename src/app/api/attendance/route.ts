import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(request: NextRequest) {
    try {
        const { searchParams } = new URL(request.url);
        const date = searchParams.get("date") || new Date().toISOString().split("T")[0];
        const employeeId = searchParams.get("employeeId") || "";

        const startOfDay = new Date(date + "T00:00:00.000Z");
        const endOfDay = new Date(date + "T23:59:59.999Z");

        const where: Record<string, unknown> = {
            date: { gte: startOfDay, lte: endOfDay },
        };
        if (employeeId) where.employeeId = employeeId;

        const attendances = await prisma.attendance.findMany({
            where,
            include: { employee: true },
            orderBy: { date: "desc" },
        });

        return NextResponse.json(attendances);
    } catch (error) {
        console.error("Fetch attendance error:", error);
        return NextResponse.json(
            { error: "Internal server error" },
            { status: 500 }
        );
    }
}

export async function POST(request: NextRequest) {
    try {
        const body = await request.json();
        const { employeeId, date, checkIn, checkOut, status } = body;

        if (!employeeId || !date) {
            return NextResponse.json(
                { error: "กรุณากรอกข้อมูลให้ครบ" },
                { status: 400 }
            );
        }

        // Check if attendance already exists for this employee on this date
        const dateStr = date.split("T")[0];
        const startOfDay = new Date(dateStr + "T00:00:00.000Z");
        const endOfDay = new Date(dateStr + "T23:59:59.999Z");

        const existing = await prisma.attendance.findFirst({
            where: {
                employeeId,
                date: { gte: startOfDay, lte: endOfDay },
            },
        });

        if (existing) {
            // Update existing record
            const attendance = await prisma.attendance.update({
                where: { id: existing.id },
                data: {
                    ...(checkIn && { checkIn: new Date(checkIn) }),
                    ...(checkOut && { checkOut: new Date(checkOut) }),
                    ...(status && { status }),
                },
                include: { employee: true },
            });
            return NextResponse.json(attendance);
        }

        // Create new record
        const attendance = await prisma.attendance.create({
            data: {
                employeeId,
                date: new Date(dateStr),
                checkIn: checkIn ? new Date(checkIn) : null,
                checkOut: checkOut ? new Date(checkOut) : null,
                status: status || "PRESENT",
            },
            include: { employee: true },
        });

        return NextResponse.json(attendance, { status: 201 });
    } catch (error) {
        console.error("Create attendance error:", error);
        return NextResponse.json(
            { error: "Internal server error" },
            { status: 500 }
        );
    }
}
