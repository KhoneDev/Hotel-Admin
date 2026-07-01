import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(request: NextRequest) {
    try {
        const { searchParams } = new URL(request.url);
        const search = searchParams.get("search") || "";

        const employees = await prisma.employee.findMany({
            where: search
                ? {
                    OR: [
                        { name: { contains: search, mode: "insensitive" } },
                        { position: { contains: search, mode: "insensitive" } },
                        { phone: { contains: search } },
                    ],
                }
                : undefined,
            orderBy: { createdAt: "desc" },
        });

        return NextResponse.json(employees);
    } catch (error) {
        console.error("Fetch employees error:", error);
        return NextResponse.json(
            { error: "Internal server error" },
            { status: 500 }
        );
    }
}

export async function POST(request: NextRequest) {
    try {
        const body = await request.json();
        const { name, position, phone, salary, startDate } = body;

        if (!name || !position || !phone || !salary || !startDate) {
            return NextResponse.json(
                { error: "กรุณากรอกข้อมูลให้ครบ" },
                { status: 400 }
            );
        }

        const employee = await prisma.employee.create({
            data: {
                name,
                position,
                phone,
                salary: parseFloat(salary),
                startDate: new Date(startDate),
            },
        });

        return NextResponse.json(employee, { status: 201 });
    } catch (error) {
        console.error("Create employee error:", error);
        return NextResponse.json(
            { error: "Internal server error" },
            { status: 500 }
        );
    }
}
