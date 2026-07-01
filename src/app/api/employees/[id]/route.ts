import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(
    request: NextRequest,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        const { id } = await params;
        const employee = await prisma.employee.findUnique({
            where: { id },
            include: { attendances: { orderBy: { date: "desc" }, take: 30 } },
        });

        if (!employee) {
            return NextResponse.json(
                { error: "ไม่พบพนักงาน" },
                { status: 404 }
            );
        }

        return NextResponse.json(employee);
    } catch (error) {
        console.error("Fetch employee error:", error);
        return NextResponse.json(
            { error: "Internal server error" },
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

        const existing = await prisma.employee.findUnique({ where: { id } });
        if (!existing) {
            return NextResponse.json(
                { error: "ไม่พบพนักงาน" },
                { status: 404 }
            );
        }

        const employee = await prisma.employee.update({
            where: { id },
            data: {
                ...(body.name && { name: body.name }),
                ...(body.position && { position: body.position }),
                ...(body.phone && { phone: body.phone }),
                ...(body.salary && { salary: parseFloat(body.salary) }),
                ...(body.startDate && { startDate: new Date(body.startDate) }),
                ...(typeof body.isActive === "boolean" && {
                    isActive: body.isActive,
                }),
            },
        });

        return NextResponse.json(employee);
    } catch (error) {
        console.error("Update employee error:", error);
        return NextResponse.json(
            { error: "Internal server error" },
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
        await prisma.employee.delete({ where: { id } });
        return NextResponse.json({ success: true });
    } catch (error) {
        console.error("Delete employee error:", error);
        return NextResponse.json(
            { error: "Internal server error" },
            { status: 500 }
        );
    }
}
