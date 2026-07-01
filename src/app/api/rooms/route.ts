import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(request: NextRequest) {
    try {
        const { searchParams } = new URL(request.url);
        const search = searchParams.get("search") || "";
        const status = searchParams.get("status") || "";

        const where: Record<string, unknown> = {};

        if (search) {
            where.OR = [
                { roomNumber: { contains: search, mode: "insensitive" } },
                { roomType: { contains: search, mode: "insensitive" } },
            ];
        }

        if (status) {
            where.status = status;
        }

        const rooms = await prisma.room.findMany({
            where,
            orderBy: { roomNumber: "asc" },
        });

        return NextResponse.json(rooms);
    } catch (error) {
        console.error("GET rooms error:", error);
        return NextResponse.json(
            { error: "Failed to fetch rooms" },
            { status: 500 }
        );
    }
}

export async function POST(request: NextRequest) {
    try {
        const body = await request.json();
        const { roomNumber, roomType, pricePerNight, status, description, imageUrl } = body;

        if (!roomNumber || !roomType || !pricePerNight) {
            return NextResponse.json(
                { error: "Room number, type, and price are required" },
                { status: 400 }
            );
        }

        const existing = await prisma.room.findUnique({
            where: { roomNumber },
        });

        if (existing) {
            return NextResponse.json(
                { error: "Room number already exists" },
                { status: 409 }
            );
        }

        const room = await prisma.room.create({
            data: {
                roomNumber,
                roomType,
                pricePerNight: parseFloat(pricePerNight),
                status: status || "AVAILABLE",
                description: description || null,
                imageUrl: imageUrl || null,
            },
        });

        return NextResponse.json(room, { status: 201 });
    } catch (error) {
        console.error("POST rooms error:", error);
        return NextResponse.json(
            { error: "Failed to create room" },
            { status: 500 }
        );
    }
}
