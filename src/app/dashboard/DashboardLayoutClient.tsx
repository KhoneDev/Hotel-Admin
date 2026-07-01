"use client";

import React from "react";
import Sidebar from "@/components/Sidebar";

interface DashboardLayoutClientProps {
    children: React.ReactNode;
    userName: string;
    userRole: string;
    permissions?: string[];
}

export default function DashboardLayoutClient({
    children,
    userName,
    userRole,
    permissions = [],
}: DashboardLayoutClientProps) {
    return (
        <div className="min-h-screen bg-[#f0f2f5]">
            <Sidebar userName={userName} userRole={userRole} permissions={permissions} />
            <main className="ml-[280px] min-h-screen transition-all duration-300">
                {children}
            </main>
        </div>
    );
}
