import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { writeFile, mkdir } from "fs/promises";
import path from "path";

export async function POST(request: NextRequest) {
    try {
        const formData = await request.formData();
        const file = formData.get("slip") as File;
        const bookingId = formData.get("bookingId") as string;

        if (!file || !bookingId) {
            return NextResponse.json({ error: "กรุณาอัปโหลดสลิปและระบุรหัสการจอง" }, { status: 400 });
        }

        // Verify booking exists
        const booking = await prisma.booking.findUnique({ where: { id: bookingId } });
        if (!booking) {
            return NextResponse.json({ error: "ไม่พบการจอง" }, { status: 404 });
        }

        // Save file
        const bytes = await file.arrayBuffer();
        const buffer = Buffer.from(bytes);

        const uploadsDir = path.join(process.cwd(), "public", "uploads", "slips");
        await mkdir(uploadsDir, { recursive: true });

        const ext = file.name.split(".").pop() || "jpg";
        const fileName = `${bookingId}-${Date.now()}.${ext}`;
        const filePath = path.join(uploadsDir, fileName);

        await writeFile(filePath, buffer);

        const slipUrl = `/uploads/slips/${fileName}`;

        // Update booking with slip URL
        await prisma.booking.update({
            where: { id: bookingId },
            data: { slipUrl },
        });

        return NextResponse.json({ success: true, slipUrl });
    } catch (error) {
        console.error("Upload slip error:", error);
        return NextResponse.json({ error: "Internal server error" }, { status: 500 });
    }
}
