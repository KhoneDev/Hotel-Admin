import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

// Public: Get available rooms for given dates
export async function GET(request: NextRequest) {
    try {
        const { searchParams } = new URL(request.url);
        const checkIn = searchParams.get("checkIn");
        const checkOut = searchParams.get("checkOut");

        if (!checkIn || !checkOut) {
            return NextResponse.json({ error: "กรุณาเลือกวันเช็คอิน-เช็คเอาท์" }, { status: 400 });
        }

        const checkInDate = new Date(checkIn);
        const checkOutDate = new Date(checkOut);

        // Get all rooms that are not under maintenance
        const allRooms = await prisma.room.findMany({
            where: { status: { not: "MAINTENANCE" } },
            orderBy: { roomNumber: "asc" },
        });

        // Find rooms with overlapping bookings
        const overlapping = await prisma.booking.findMany({
            where: {
                status: { in: ["PENDING", "APPROVED"] },
                AND: [
                    { checkInDate: { lt: checkOutDate } },
                    { checkOutDate: { gt: checkInDate } },
                ],
            },
            select: { roomId: true },
        });

        const occupiedRoomIds = new Set(overlapping.map((b) => b.roomId));

        const availableRooms = allRooms.filter((r) => !occupiedRoomIds.has(r.id));

        return NextResponse.json(availableRooms);
    } catch (error) {
        console.error("Public rooms error:", error);
        return NextResponse.json({ error: "Internal server error" }, { status: 500 });
    }
}
