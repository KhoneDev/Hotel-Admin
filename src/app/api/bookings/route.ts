import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getNextBookingCode, calculateTotalPrice } from "@/lib/utils";

// GET /api/bookings?search=&status=&dateFrom=&dateTo=
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const search = searchParams.get("search") || "";
    const status = searchParams.get("status") || "";
    const dateFrom = searchParams.get("dateFrom") || "";
    const dateTo = searchParams.get("dateTo") || "";

    const where: Record<string, any> = {};

    if (search) {
      where.OR = [
        { bookingCode: { contains: search, mode: "insensitive" } },
        { customerName: { contains: search, mode: "insensitive" } },
        { phone: { contains: search } },
      ];
    }

    if (status) where.status = status;

    if (dateFrom || dateTo) {
      where.checkInDate = {};
      if (dateFrom) (where.checkInDate as any).gte = new Date(dateFrom);
      if (dateTo) (where.checkInDate as any).lte = new Date(dateTo);
    }

    const bookings = await prisma.booking.findMany({
      where,
      include: {
        room: true, // ดึงข้อมูลห้อง
        logs: { orderBy: { createdAt: "desc" } }, // ดึง logs เรียงล่าสุด
      },
      orderBy: { createdAt: "desc" },
    });

    return NextResponse.json(bookings);
  } catch (error) {
    console.error("GET bookings error:", error);
    return NextResponse.json(
      { error: "ໂຫຼດຂໍ້ມູນການຈອງບໍ່ສຳເລັດ" },
      { status: 500 }
    );
  }
}

// POST /api/bookings
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { customerName, phone, checkInDate, checkOutDate, roomId, paymentStatus } = body;

    if (!customerName || !phone || !checkInDate || !checkOutDate || !roomId) {
      return NextResponse.json(
        { error: "ກະລຸນາປ້ອນຂໍ້ມູນໃຫ້ຄົບຖ້ວນ" },
        { status: 400 }
      );
    }

    const checkIn = new Date(checkInDate);
    const checkOut = new Date(checkOutDate);

    if (checkIn >= checkOut) {
      return NextResponse.json(
        { error: "ວັນທີ check-out ຕ້ອງຫຼັງວັນທີ check-in" },
        { status: 400 }
      );
    }

    // ตรวจสอบห้อง
    const room = await prisma.room.findUnique({ where: { id: roomId } });
    if (!room) return NextResponse.json({ error: "ບໍ່ພົບຫ້ອງພັກ" }, { status: 404 });
    if (room.status === "MAINTENANCE")
      return NextResponse.json(
        { error: "ຫ້ອງພັກກຳລັງປິດປັບປຸງ" },
        { status: 400 }
      );

    // ตรวจสอบ overlapping bookings
    const overlapping = await prisma.booking.findFirst({
      where: {
        roomId,
        status: { in: ["PENDING", "APPROVED"] },
        AND: [{ checkInDate: { lt: checkOut } }, { checkOutDate: { gt: checkIn } }],
      },
    });

    if (overlapping)
      return NextResponse.json(
        {
          error: `ຫ້ອງພັກບໍ່ຫວ່າງໃນຊ່ວງເວລານີ້ ${overlapping.checkInDate.toLocaleDateString()} ຫາ ${overlapping.checkOutDate.toLocaleDateString()} (${overlapping.bookingCode})`,
        },
        { status: 409 }
      );

    // สร้าง booking code และคำนวณราคา
    const bookingCode = await getNextBookingCode();
    const totalPrice = calculateTotalPrice(checkIn, checkOut, room.pricePerNight);

    const booking = await prisma.booking.create({
      data: {
        bookingCode,
        customerName,
        phone,
        checkInDate: checkIn,
        checkOutDate: checkOut,
        totalPrice,
        status: "PENDING",
        paymentStatus: paymentStatus || "UNPAID",
        roomId,
      },
      include: {
        room: true,
        logs: { orderBy: { createdAt: "desc" } }, // include logs
      },
    });

    return NextResponse.json(booking, { status: 201 });
  } catch (error) {
    console.error("POST bookings error:", error);
    return NextResponse.json({ error: "ສ້າງການຈອງບໍ່ສຳເລັດ" }, { status: 500 });
  }
}