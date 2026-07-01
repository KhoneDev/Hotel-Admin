import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(
    request: NextRequest,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        const { id } = await params;
        const room = await prisma.room.findUnique({
            where: { id },
            include: { bookings: true },
        });

        if (!room) {
            return NextResponse.json({ error: "Room not found" }, { status: 404 });
        }

        return NextResponse.json(room);
    } catch (error) {
        console.error("GET room error:", error);
        return NextResponse.json(
            { error: "Failed to fetch room" },
            { status: 500 }
        );
    }
}

export async function PUT(
    request: NextRequest,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        const { id } = await params;
        const body = await request.json();
        const { roomNumber, roomType, pricePerNight, status, description, imageUrl } = body;

        const existing = await prisma.room.findUnique({ where: { id } });
        if (!existing) {
            return NextResponse.json({ error: "Room not found" }, { status: 404 });
        }

        if (roomNumber && roomNumber !== existing.roomNumber) {
            const duplicate = await prisma.room.findUnique({
                where: { roomNumber },
            });
            if (duplicate) {
                return NextResponse.json(
                    { error: "Room number already exists" },
                    { status: 409 }
                );
            }
        }

        const room = await prisma.room.update({
            where: { id },
            data: {
                roomNumber: roomNumber ?? existing.roomNumber,
                roomType: roomType ?? existing.roomType,
                pricePerNight: pricePerNight
                    ? parseFloat(pricePerNight)
                    : existing.pricePerNight,
                status: status ?? existing.status,
                description: description !== undefined ? description : existing.description,
                imageUrl: imageUrl !== undefined ? imageUrl : existing.imageUrl,
            },
        });

        return NextResponse.json(room);
    } catch (error) {
        console.error("PUT room error:", error);
        return NextResponse.json(
            { error: "Failed to update room" },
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
        const existing = await prisma.room.findUnique({ where: { id } });
        if (!existing) {
            return NextResponse.json({ error: "Room not found" }, { status: 404 });
        }

        await prisma.room.delete({ where: { id } });

        return NextResponse.json({ success: true, message: "Room deleted" });
    } catch (error) {
        console.error("DELETE room error:", error);
        return NextResponse.json(
            { error: "Failed to delete room" },
            { status: 500 }
        );
    }
}
