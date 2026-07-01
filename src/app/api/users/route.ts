import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { hashPassword } from "@/lib/auth";

export async function GET() {
    try {
        const users = await prisma.user.findMany({
            select: { id: true, name: true, email: true, role: true, permissions: true, createdAt: true },
            orderBy: { createdAt: "asc" },
        });
        return NextResponse.json(users);
    } catch (error) {
        console.error("GET users error:", error);
        return NextResponse.json({ error: "ເກີດຂໍ້ຜິດພາດພາຍໃນລະບົບ" }, { status: 500 });
    }
}

export async function POST(request: NextRequest) {
    try {
        const body = await request.json();
        const { name, email, password, role, permissions } = body;

        if (!name || !email || !password) {
            return NextResponse.json(
                { error: "ກະລຸນາປ້ອນຊື່, ອີເມວ ແລະ ລະຫັດຜ່ານ" },
                { status: 400 }
            );
        }

        // Check if email already exists
        const existing = await prisma.user.findUnique({ where: { email } });
        if (existing) {
            return NextResponse.json(
                { error: "ອີເມວນີ້ຖືກນຳໃຊ້ແລ້ວ" },
                { status: 409 }
            );
        }

        const hashedPassword = await hashPassword(password);

        const user = await prisma.user.create({
            data: {
                name,
                email,
                password: hashedPassword,
                role: role || "STAFF",
                permissions: permissions ? JSON.stringify(permissions) : null,
            },
            select: { id: true, name: true, email: true, role: true, permissions: true, createdAt: true },
        });

        return NextResponse.json(user, { status: 201 });
    } catch (error) {
        console.error("POST user error:", error);
        return NextResponse.json({ error: "ເກີດຂໍ້ຜິດພາດພາຍໃນລະບົບ" }, { status: 500 });
    }
}

export async function PUT(request: NextRequest) {
    try {
        const body = await request.json();
        const { id, name, email, password, role, permissions } = body;

        if (!id) {
            return NextResponse.json({ error: "ກະລຸນາລະບຸ ID ຜູ້ໃຊ້" }, { status: 400 });
        }

        const existing = await prisma.user.findUnique({ where: { id } });
        if (!existing) {
            return NextResponse.json({ error: "ບໍ່ພົບຜູ້ໃຊ້" }, { status: 404 });
        }

        const updateData: Record<string, unknown> = {};

        if (name) updateData.name = name;
        if (email && email !== existing.email) {
            const dup = await prisma.user.findUnique({ where: { email } });
            if (dup) {
                return NextResponse.json({ error: "ອີເມວນີ້ຖືກນຳໃຊ້ແລ້ວ" }, { status: 409 });
            }
            updateData.email = email;
        }
        if (password) {
            updateData.password = await hashPassword(password);
        }
        if (role) updateData.role = role;
        if (permissions !== undefined) {
            updateData.permissions = JSON.stringify(permissions);
        }

        const user = await prisma.user.update({
            where: { id },
            data: updateData,
            select: { id: true, name: true, email: true, role: true, permissions: true, createdAt: true },
        });

        return NextResponse.json(user);
    } catch (error) {
        console.error("PUT user error:", error);
        return NextResponse.json({ error: "ເກີດຂໍ້ຜິດພາດພາຍໃນລະບົບ" }, { status: 500 });
    }
}

export async function DELETE(request: NextRequest) {
    try {
        const { searchParams } = new URL(request.url);
        const id = searchParams.get("id");

        if (!id) {
            return NextResponse.json({ error: "ກະລຸນາລະບຸ ID ຜູ້ໃຊ້" }, { status: 400 });
        }

        const existing = await prisma.user.findUnique({ where: { id } });
        if (!existing) {
            return NextResponse.json({ error: "ບໍ່ພົບຜູ້ໃຊ້" }, { status: 404 });
        }

        // Prevent deleting the last admin
        if (existing.role === "ADMIN") {
            const adminCount = await prisma.user.count({ where: { role: "ADMIN" } });
            if (adminCount <= 1) {
                return NextResponse.json(
                    { error: "ບໍ່ສາມາດລຶບ Admin ຄົນສຸດທ້າຍໄດ້" },
                    { status: 400 }
                );
            }
        }

        await prisma.user.delete({ where: { id } });

        return NextResponse.json({ success: true, message: "ລຶບຜູ້ໃຊ້ສຳເລັດ" });
    } catch (error) {
        console.error("DELETE user error:", error);
        return NextResponse.json({ error: "ເກີດຂໍ້ຜິດພາດພາຍໃນລະບົບ" }, { status: 500 });
    }
}
