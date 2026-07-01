import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET() {
    try {
        // Get current date info
        const now = new Date();
        const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
        const endOfMonth = new Date(now.getFullYear(), now.getMonth() + 1, 0, 23, 59, 59);

        // Daily revenue for the current month
        const dailyBookings = await prisma.booking.findMany({
            where: {
                createdAt: { gte: startOfMonth, lte: endOfMonth },
                paymentStatus: "PAID",
            },
            orderBy: { createdAt: "asc" },
        });

        const dailyRevenueMap = new Map<string, number>();
        dailyBookings.forEach((b) => {
            const dateKey = b.createdAt.toISOString().split("T")[0];
            dailyRevenueMap.set(dateKey, (dailyRevenueMap.get(dateKey) || 0) + b.totalPrice);
        });
        const dailyRevenue = Array.from(dailyRevenueMap).map(([date, revenue]) => ({
            date,
            revenue,
        }));

        // Monthly revenue for the current year
        const yearStart = new Date(now.getFullYear(), 0, 1);
        const yearEnd = new Date(now.getFullYear(), 11, 31, 23, 59, 59);

        const yearlyBookings = await prisma.booking.findMany({
            where: {
                createdAt: { gte: yearStart, lte: yearEnd },
                paymentStatus: "PAID",
            },
        });

        const monthlyRevenueMap = new Map<string, number>();
        const monthNames = [
            "Jan", "Feb", "Mar", "Apr", "May", "Jun",
            "Jul", "Aug", "Sep", "Oct", "Nov", "Dec",
        ];

        // Initialize all months
        monthNames.forEach((month) => {
            monthlyRevenueMap.set(month, 0);
        });

        yearlyBookings.forEach((b) => {
            const month = monthNames[b.createdAt.getMonth()];
            monthlyRevenueMap.set(month, (monthlyRevenueMap.get(month) || 0) + b.totalPrice);
        });

        const monthlyRevenue = Array.from(monthlyRevenueMap).map(
            ([month, revenue]) => ({ month, revenue })
        );

        // Bookings per month
        const allBookings = await prisma.booking.findMany({
            where: {
                createdAt: { gte: yearStart, lte: yearEnd },
            },
        });

        const bookingsPerMonthMap = new Map<string, number>();
        monthNames.forEach((month) => {
            bookingsPerMonthMap.set(month, 0);
        });

        allBookings.forEach((b) => {
            const month = monthNames[b.createdAt.getMonth()];
            bookingsPerMonthMap.set(month, (bookingsPerMonthMap.get(month) || 0) + 1);
        });

        const bookingsPerMonth = Array.from(bookingsPerMonthMap).map(
            ([month, count]) => ({ month, count })
        );

        return NextResponse.json({
            dailyRevenue,
            monthlyRevenue,
            bookingsPerMonth,
        });
    } catch (error) {
        console.error("Reports error:", error);
        return NextResponse.json(
            { error: "Failed to generate reports" },
            { status: 500 }
        );
    }
}
