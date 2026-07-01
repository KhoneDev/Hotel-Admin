import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getAuthUser } from "@/lib/auth";

export async function GET(
    request: NextRequest,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        const { id } = await params;
        const booking = await prisma.booking.findUnique({
            where: { id },
            include: {
                room: true,
                logs: {
                    orderBy: { createdAt: "desc" },
                },
            },
        });

        if (!booking) {
            return NextResponse.json(
                { error: "Booking not found" },
                { status: 404 }
            );
        }

        return NextResponse.json(booking);
    } catch (error) {
        console.error("GET booking error:", error);
        return NextResponse.json(
            { error: "ໂຫຼດຂໍ້ມູນການຈອງບໍ່ສຳເລັດ" },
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
        const { action, paymentStatus, note } = body;

        const authUser = await getAuthUser();
        const createdBy = authUser?.name || "System";
        let logAction = "";
        let logNote = note || "";

        const existing = await prisma.booking.findUnique({
            where: { id },
            include: { room: true },
        });

        if (!existing) {
            return NextResponse.json(
                { error: "Booking not found" },
                { status: 404 }
            );
        }

        const updateData: Record<string, unknown> = {};

        // Handle status actions
        switch (action) {
            case "approve":
                if (existing.status !== "PENDING") {
                    return NextResponse.json(
                        { error: "ອະນຸມັດໄດ້ສະເພາະການຈອງທີ່ລໍຖ້າດຳເນີນການ" },
                        { status: 400 }
                    );
                }
                updateData.status = "APPROVED";
                logAction = "APPROVE";
                // Set room to occupied if check-in date is today or past
                if (new Date(existing.checkInDate) <= new Date()) {
                    await prisma.room.update({
                        where: { id: existing.roomId },
                        data: { status: "OCCUPIED" },
                    });
                }
                break;

            case "cancel":
                if (existing.status === "COMPLETED") {
                    return NextResponse.json(
                        { error: "ບໍ່ສາມາດຍົກເລີກການຈອງທີ່ສຳເລັດແລ້ວ" },
                        { status: 400 }
                    );
                }
                updateData.status = "CANCELLED";
                logAction = "CANCEL";
                // Free up the room
                await prisma.room.update({
                    where: { id: existing.roomId },
                    data: { status: "AVAILABLE" },
                });
                break;

            case "checkin":
                if (existing.status !== "APPROVED") {
                    return NextResponse.json(
                        { error: "check-in ໄດ້ສະເພາະການຈອງທີ່ອະນຸມັດແລ້ວ" },
                        { status: 400 }
                    );
                }
                updateData.status = "APPROVED"; // Already APPROVED but maybe for logging? Actually check-in usually changes status to CHECKED_IN? But schema has APPROVED/PENDING/COMPLETED/CANCELLED. 
                // Wait, schema status: PENDING, APPROVED, CANCELLED, COMPLETED. 
                // Maybe we use APPROVED for checked-in or add CHECKED_IN status?
                // Schema enum: PENDING, APPROVED, CANCELLED, COMPLETED.
                // Assuming "APPROVED" means reserved but not necessarily checked in? Or maybe we lack "CHECKED_IN" status.
                // But the UI seems to treat APPROVED as checked-in for occupancy?
                // Let's stick to existing logic but log action "CHECKIN".
                // Actually, if status doesn't change from APPROVED, Prisma update won't do much, but we log it.
                // Wait, line 96: updateData.status = "APPROVED"; (no change) is redundant but harmless.
                logAction = "CHECKIN";
                await prisma.room.update({
                    where: { id: existing.roomId },
                    data: { status: "OCCUPIED" },
                });
                break;

            case "checkout":
                if (existing.status !== "APPROVED") {
                    return NextResponse.json(
                        { error: "check-out ໄດ້ສະເພາະການຈອງທີ່ອະນຸມັດ/check-in ແລ້ວ" },
                        { status: 400 }
                    );
                }
                updateData.status = "COMPLETED";
                logAction = "CHECKOUT";
                updateData.paymentStatus = "PAID";
                await prisma.room.update({
                    where: { id: existing.roomId },
                    data: { status: "AVAILABLE" },
                });
                break;

            default:
                // General update (e.g. payment status change)
                break;
        }

        if (paymentStatus) {
            updateData.paymentStatus = paymentStatus;
        }

        const booking = await prisma.booking.update({
            where: { id },
            data: updateData,
            include: { room: true },
        });

        if (logAction) {
            await prisma.bookingLog.create({
                data: {
                    bookingId: id,
                    action: logAction,
                    note: logNote,
                    createdBy,
                },
            });
        }

        return NextResponse.json(booking);
    } catch (error) {
        console.error("PUT booking error:", error);
        return NextResponse.json(
            { error: "ອັບເດດການຈອງບໍ່ສຳເລັດ" },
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
        const existing = await prisma.booking.findUnique({ where: { id } });
        if (!existing) {
            return NextResponse.json(
                { error: "Booking not found" },
                { status: 404 }
            );
        }

        await prisma.booking.delete({ where: { id } });

        return NextResponse.json({ success: true, message: "ລຶບການຈອງສຳເລັດ" });
    } catch (error) {
        console.error("DELETE booking error:", error);
        return NextResponse.json(
            { error: "ລຶບການຈອງບໍ່ສຳເລັດ" },
            { status: 500 }
        );
    }
}
