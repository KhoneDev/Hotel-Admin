import { cookies } from "next/headers";
import { verifyToken } from "@/lib/auth";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import DashboardLayoutClient from "./DashboardLayoutClient";

export default async function DashboardLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    const cookieStore = await cookies();
    const token = cookieStore.get("token")?.value;

    if (!token) {
        redirect("/login");
    }

    const payload = verifyToken(token);
    if (!payload) {
        redirect("/login");
    }

    // Fetch user permissions from DB
    let permissions: string[] = [];
    if (payload.role === "STAFF") {
        const user = await prisma.user.findUnique({
            where: { id: payload.userId },
            select: { permissions: true },
        });
        if (user?.permissions) {
            try {
                permissions = JSON.parse(user.permissions);
            } catch {
                permissions = [];
            }
        }
    }

    return (
        <DashboardLayoutClient
            userName={payload.name}
            userRole={payload.role}
            permissions={permissions}
        >
            {children}
        </DashboardLayoutClient>
    );
}
