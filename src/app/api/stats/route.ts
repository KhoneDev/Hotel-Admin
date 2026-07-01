import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET() {
    try {
        const now = new Date();
        const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);

        const [
            totalBookings,
            pendingBookings,
            approvedBookings,
            cancelledBookings,
            completedBookings,
            totalRooms,
            availableRooms,
            occupiedRooms,
            paidBookings,
            monthlyPaidBookings,
        ] = await Promise.all([
            prisma.booking.count(),
            prisma.booking.count({ where: { status: "PENDING" } }),
            prisma.booking.count({ where: { status: "APPROVED" } }),
            prisma.booking.count({ where: { status: "CANCELLED" } }),
            prisma.booking.count({ where: { status: "COMPLETED" } }),
            prisma.room.count(),
            prisma.room.count({ where: { status: "AVAILABLE" } }),
            prisma.room.count({ where: { status: "OCCUPIED" } }),
            prisma.booking.findMany({ where: { paymentStatus: "PAID" } }),
            prisma.booking.findMany({
                where: {
                    paymentStatus: "PAID",
                    createdAt: { gte: startOfMonth },
                },
            }),
        ]);

        const totalRevenue = paidBookings.reduce((sum, b) => sum + b.totalPrice, 0);
        const monthlyRevenue = monthlyPaidBookings.reduce(
            (sum, b) => sum + b.totalPrice,
            0
        );

        return NextResponse.json({
            totalBookings,
            pendingBookings,
            approvedBookings,
            cancelledBookings,
            completedBookings,
            totalRevenue,
            monthlyRevenue,
            totalRooms,
            availableRooms,
            occupiedRooms,
        });
    } catch (error) {
        console.error("Stats error:", error);
        return NextResponse.json(
            { error: "Failed to fetch stats" },
            { status: 500 }
        );
    }
}
