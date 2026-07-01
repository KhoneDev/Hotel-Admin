import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getNextBookingCode, calculateTotalPrice } from "@/lib/utils";

// Public: Create a booking (no auth required)
export async function POST(request: NextRequest) {
    try {
        const body = await request.json();
        const { customerName, phone, checkInDate, checkOutDate, roomId } = body;

        if (!customerName || !phone || !checkInDate || !checkOutDate || !roomId) {
            return NextResponse.json({ error: "กรุณากรอกข้อมูลให้ครบ" }, { status: 400 });
        }

        const checkIn = new Date(checkInDate);
        const checkOut = new Date(checkOutDate);

        if (checkIn >= checkOut) {
            return NextResponse.json({ error: "วันเช็คเอาท์ต้องหลังจากวันเช็คอิน" }, { status: 400 });
        }

        // Verify room exists
        const room = await prisma.room.findUnique({ where: { id: roomId } });
        if (!room) {
            return NextResponse.json({ error: "ไม่พบห้องพัก" }, { status: 404 });
        }

        // Check overlapping
        const overlapping = await prisma.booking.findFirst({
            where: {
                roomId,
                status: { in: ["PENDING", "APPROVED"] },
                AND: [
                    { checkInDate: { lt: checkOut } },
                    { checkOutDate: { gt: checkIn } },
                ],
            },
        });

        if (overlapping) {
            return NextResponse.json({ error: "ห้องนี้ถูกจองในวันที่เลือกแล้ว" }, { status: 409 });
        }

        // Find or create customer
        let customer = await prisma.customer.findUnique({ where: { phone } });
        if (!customer) {
            customer = await prisma.customer.create({
                data: { name: customerName, phone },
            });
        }

        // Check for applicable promotions
        const now = new Date();
        const activePromotions = await prisma.promotion.findMany({
            where: {
                isActive: true,
                startDate: { lte: now },
                endDate: { gte: now },
                minVisits: { lte: customer.visitCount },
                OR: [
                    { tier: null },
                    { tier: customer.tier },
                ],
            },
            orderBy: { discountValue: "desc" },
        });

        const totalPrice = calculateTotalPrice(checkIn, checkOut, room.pricePerNight);
        let discountAmount = 0;
        let promotionId = null;

        if (activePromotions.length > 0) {
            const promo = activePromotions[0]; // Best discount
            promotionId = promo.id;
            if (promo.discountType === "PERCENT") {
                discountAmount = Math.round(totalPrice * (promo.discountValue / 100));
            } else {
                discountAmount = promo.discountValue;
            }
        }

        const finalPrice = totalPrice - discountAmount;
        const bookingCode = await getNextBookingCode();

        const booking = await prisma.booking.create({
            data: {
                bookingCode,
                customerName,
                phone,
                checkInDate: checkIn,
                checkOutDate: checkOut,
                totalPrice,
                discountAmount,
                finalPrice,
                status: "PENDING",
                paymentStatus: "UNPAID",
                roomId,
                customerId: customer.id,
                promotionId,
            },
            include: { room: true },
        });

        // Increment visit count
        await prisma.customer.update({
            where: { id: customer.id },
            data: { visitCount: { increment: 1 } },
        });

        // Auto-upgrade tier
        const newVisitCount = customer.visitCount + 1;
        let newTier = customer.tier;
        if (newVisitCount >= 10) newTier = "VIP";
        else if (newVisitCount >= 5) newTier = "GOLD";
        else if (newVisitCount >= 3) newTier = "SILVER";

        if (newTier !== customer.tier) {
            await prisma.customer.update({
                where: { id: customer.id },
                data: { tier: newTier },
            });
        }

        return NextResponse.json({
            booking,
            discount: discountAmount > 0 ? { amount: discountAmount, promotionName: activePromotions[0]?.name } : null,
            customer: { ...customer, visitCount: newVisitCount, tier: newTier },
        }, { status: 201 });
    } catch (error) {
        console.error("Public booking error:", error);
        return NextResponse.json({ error: "Internal server error" }, { status: 500 });
    }
}
