"use client";

import React, { useEffect, useState, useRef } from "react";
import Header from "@/components/Header";

interface Stats {
    totalBookings: number;
    pendingBookings: number;
    approvedBookings: number;
    cancelledBookings: number;
    completedBookings: number;
    totalRevenue: number;
    monthlyRevenue: number;
    totalRooms: number;
    availableRooms: number;
    occupiedRooms: number;
}

interface ReportData {
    monthlyRevenue: { month: string; revenue: number }[];
}

export default function DashboardPage() {
    const [stats, setStats] = useState<Stats | null>(null);
    const [report, setReport] = useState<ReportData | null>(null);
    const [loading, setLoading] = useState(true);
    const donutRef = useRef<HTMLCanvasElement>(null);

    useEffect(() => {
        Promise.all([
            fetch("/api/stats").then((r) => r.json()),
            fetch("/api/reports").then((r) => r.json()),
        ])
            .then(([statsData, reportData]) => {
                setStats(statsData);
                setReport(reportData);
                setLoading(false);
            })
            .catch(() => setLoading(false));
    }, []);

    // Draw donut chart
    useEffect(() => {
        if (!donutRef.current || !stats) return;

        const canvas = donutRef.current;
        const ctx = canvas.getContext("2d");
        if (!ctx) return;

        const dpr = window.devicePixelRatio || 1;
        const size = 200;
        canvas.width = size * dpr;
        canvas.height = size * dpr;
        canvas.style.width = `${size}px`;
        canvas.style.height = `${size}px`;
        ctx.scale(dpr, dpr);

        const cx = size / 2;
        const cy = size / 2;
        const radius = 80;
        const lineWidth = 28;

        const maintenanceRooms = Math.max(stats.totalRooms - stats.availableRooms - stats.occupiedRooms, 0);
        const bookedRooms = stats.approvedBookings;

        const segments = [
            { value: stats.availableRooms, color: "#10b981" },   // ว่าง - green
            { value: stats.occupiedRooms, color: "#f97316" },     // ไม่ว่าง - orange
            { value: maintenanceRooms, color: "#ef4444" },        // ซ่อมบำรุง - red
            { value: bookedRooms, color: "#8b5cf6" },             // จองแล้ว - purple
        ];

        const total = segments.reduce((s, seg) => s + seg.value, 0) || 1;
        let startAngle = -Math.PI / 2;

        segments.forEach((seg) => {
            if (seg.value === 0) return;
            const sliceAngle = (seg.value / total) * 2 * Math.PI;
            ctx.beginPath();
            ctx.arc(cx, cy, radius, startAngle, startAngle + sliceAngle);
            ctx.strokeStyle = seg.color;
            ctx.lineWidth = lineWidth;
            ctx.lineCap = "round";
            ctx.stroke();
            startAngle += sliceAngle + 0.04; // small gap
        });

        // Center text
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillStyle = "#1f2937";
        ctx.font = "bold 28px Inter, sans-serif";
        ctx.fillText(String(stats.totalRooms), cx, cy - 8);
        ctx.font = "12px Inter, sans-serif";
        ctx.fillStyle = "#6b7280";
        ctx.fillText("ทั้งหมด", cx, cy + 14);
    }, [stats]);

    const formatCurrency = (n: number) =>
        new Intl.NumberFormat("th-TH").format(n);

    const thaiMonths: Record<string, string> = {
        Jan: "ມ.ກ.", Feb: "ກ.ພ.", Mar: "ມີ.ນ.", Apr: "ເມ.ສ.",
        May: "ພ.ພ.", Jun: "ມິ.ຖ.", Jul: "ກ.ລ.", Aug: "ສ.ຫ.",
        Sep: "ກ.ຍ.", Oct: "ຕ.ລ.", Nov: "ພ.ຈ.", Dec: "ທ.ວ.",
    };

    if (loading) {
        return (
            <div className="flex items-center justify-center min-h-screen">
                <div className="w-8 h-8 border-4 border-blue-500 border-t-transparent rounded-full animate-spin" />
            </div>
        );
    }

    const totalRooms = stats?.totalRooms || 1;
    const availableRooms = stats?.availableRooms || 0;
    const occupiedRooms = stats?.occupiedRooms || 0;
    const availablePercent = Math.round((availableRooms / totalRooms) * 100);
    const occupiedPercent = Math.round((occupiedRooms / totalRooms) * 100);

    // Get max revenue for chart scaling
    const monthlyData = report?.monthlyRevenue || [];
    const maxRevenue = Math.max(...monthlyData.map((m) => m.revenue), 1);

    // Y-axis ticks for bar chart
    const yTicks = [];
    const step = Math.ceil(maxRevenue / 4 / 5000) * 5000;
    for (let i = 0; i <= 4; i++) yTicks.push(step * i);
    const chartMax = yTicks[yTicks.length - 1] || 1;

    return (
        <div>
            <Header title="Dashboard" subtitle="ພາບລວມລະບົບຈອງຫ້ອງພັກ" />

            <div className="px-8 pb-8 space-y-6">
                {/* Top Stats Cards */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5 animate-fade-in">
                    {/* ห้องว่าง */}
                    <div className="bg-white rounded-2xl p-5 border border-gray-100 card-hover">
                        <div className="flex items-start justify-between">
                            <div className="flex-1">
                                <p className="text-sm text-gray-500 font-medium">ຫ້ອງຫວ່າງ</p>
                                <p className="text-3xl font-bold text-gray-900 mt-1">{availableRooms}</p>
                                <p className="text-xs text-gray-400 mt-0.5">ຈາກທັງໝົດ {totalRooms}</p>
                            </div>
                            <div className="w-11 h-11 rounded-xl bg-gradient-to-br from-emerald-500 to-emerald-600 flex items-center justify-center text-white shadow-lg shadow-emerald-500/20">
                                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5" />
                                </svg>
                            </div>
                        </div>
                        <div className="mt-3">
                            <div className="flex items-center justify-between mb-1">
                                <span className="text-xs text-gray-400">ອັດຕາສ່ວນ</span>
                                <span className="text-xs font-semibold text-emerald-600">{availablePercent}%</span>
                            </div>
                            <div className="w-full bg-gray-100 rounded-full h-2">
                                <div
                                    className="bg-gradient-to-r from-emerald-400 to-emerald-600 h-2 rounded-full transition-all duration-700"
                                    style={{ width: `${availablePercent}%` }}
                                />
                            </div>
                        </div>
                        <p className="text-xs text-emerald-500 mt-2 flex items-center gap-1">
                            <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 10l7-7m0 0l7 7m-7-7v18" />
                            </svg>
                            +5% ຈາກເດືອນກ່ອນ
                        </p>
                    </div>

                    {/* ห้องไม่ว่าง */}
                    <div className="bg-white rounded-2xl p-5 border border-gray-100 card-hover">
                        <div className="flex items-start justify-between">
                            <div className="flex-1">
                                <p className="text-sm text-gray-500 font-medium">ຫ້ອງບໍ່ຫວ່າງ</p>
                                <p className="text-3xl font-bold text-gray-900 mt-1">{occupiedRooms}</p>
                                <p className="text-xs text-gray-400 mt-0.5">ຈາກທັງໝົດ {totalRooms}</p>
                            </div>
                            <div className="w-11 h-11 rounded-xl bg-gradient-to-br from-orange-400 to-orange-500 flex items-center justify-center text-white shadow-lg shadow-orange-500/20">
                                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0z" />
                                </svg>
                            </div>
                        </div>
                        <div className="mt-3">
                            <div className="flex items-center justify-between mb-1">
                                <span className="text-xs text-gray-400">ອັດຕາສ່ວນ</span>
                                <span className="text-xs font-semibold text-orange-600">{occupiedPercent}%</span>
                            </div>
                            <div className="w-full bg-gray-100 rounded-full h-2">
                                <div
                                    className="bg-gradient-to-r from-orange-400 to-orange-500 h-2 rounded-full transition-all duration-700"
                                    style={{ width: `${occupiedPercent}%` }}
                                />
                            </div>
                        </div>
                        <p className="text-xs text-red-500 mt-2 flex items-center gap-1">
                            <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 14l-7 7m0 0l-7-7m7 7V3" />
                            </svg>
                            -3% ຈາກເດືອນກ່ອນ
                        </p>
                    </div>

                    {/* รายได้วันนี้ */}
                    <div className="bg-white rounded-2xl p-5 border border-gray-100 card-hover">
                        <div className="flex items-start justify-between">
                            <div className="flex-1">
                                <p className="text-sm text-gray-500 font-medium">ລາຍຮັບມື້ນີ້</p>
                                <p className="text-3xl font-bold text-gray-900 mt-1">
                                    {formatCurrency(stats?.monthlyRevenue || 0)}
                                </p>
                            </div>
                            <div className="w-11 h-11 rounded-xl bg-gradient-to-br from-amber-400 to-yellow-500 flex items-center justify-center text-white shadow-lg shadow-amber-500/20">
                                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                                </svg>
                            </div>
                        </div>
                        <p className="text-xs text-emerald-500 mt-3 flex items-center gap-1">
                            <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 10l7-7m0 0l7 7m-7-7v18" />
                            </svg>
                            +12% ຈາກເດືອນກ່ອນ
                        </p>
                    </div>

                    {/* การจองใหม่ */}
                    <div className="bg-white rounded-2xl p-5 border border-gray-100 card-hover">
                        <div className="flex items-start justify-between">
                            <div className="flex-1">
                                <p className="text-sm text-gray-500 font-medium">ການຈອງໃໝ່</p>
                                <p className="text-3xl font-bold text-gray-900 mt-1">
                                    {stats?.totalBookings || 0}
                                </p>
                            </div>
                            <div className="w-11 h-11 rounded-xl bg-gradient-to-br from-violet-500 to-purple-600 flex items-center justify-center text-white shadow-lg shadow-violet-500/20">
                                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                                </svg>
                            </div>
                        </div>
                        <p className="text-xs text-emerald-500 mt-3 flex items-center gap-1">
                            <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 10l7-7m0 0l7 7m-7-7v18" />
                            </svg>
                            +2 ຈາກເດືອນກ່ອນ
                        </p>
                    </div>
                </div>

                {/* Charts Row */}
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 animate-fade-in">
                    {/* Monthly Revenue Bar Chart */}
                    <div className="lg:col-span-2 bg-white rounded-2xl p-6 border border-gray-100">
                        <h3 className="text-lg font-bold text-gray-900 mb-6">ລາຍຮັບລາຍເດືອນ</h3>
                        <div className="flex gap-4">
                            {/* Y-axis labels */}
                            <div className="flex flex-col justify-between h-[250px] text-right pr-2 pb-6">
                                {[...yTicks].reverse().map((v) => (
                                    <span key={v} className="text-[11px] text-gray-400 font-medium">
                                        {formatCurrency(v)}
                                    </span>
                                ))}
                            </div>

                            {/* Bars */}
                            <div className="flex-1 flex items-end gap-3 h-[250px] border-b border-l border-gray-200 pb-0 pl-0 relative">
                                {/* Grid lines */}
                                {yTicks.map((v, i) => (
                                    <div
                                        key={`grid-${i}`}
                                        className="absolute left-0 right-0 border-t border-dashed border-gray-100"
                                        style={{ bottom: `${(v / chartMax) * 100}%` }}
                                    />
                                ))}

                                {monthlyData.map((item) => {
                                    const height = chartMax > 0 ? (item.revenue / chartMax) * 100 : 0;
                                    return (
                                        <div key={item.month} className="flex-1 flex flex-col items-center gap-1 relative z-10">
                                            <div className="w-full flex justify-center">
                                                <div
                                                    className="w-[70%] rounded-t-lg bg-gradient-to-t from-emerald-600 to-emerald-400 transition-all duration-700 hover:from-emerald-500 hover:to-emerald-300 cursor-pointer relative group"
                                                    style={{ height: `${Math.max(height, item.revenue > 0 ? 3 : 0)}%`, minHeight: item.revenue > 0 ? '4px' : '0' }}
                                                >
                                                    {/* Tooltip */}
                                                    <div className="absolute -top-10 left-1/2 -translate-x-1/2 bg-gray-800 text-white text-[10px] px-2 py-1 rounded opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap pointer-events-none z-20">
                                                        ฿{formatCurrency(item.revenue)}
                                                    </div>
                                                </div>
                                            </div>
                                            <span className="text-[11px] font-medium text-gray-500 mt-1">
                                                {thaiMonths[item.month] || item.month}
                                            </span>
                                        </div>
                                    );
                                })}
                            </div>
                        </div>
                    </div>

                    {/* Room Status Donut Chart */}
                    <div className="bg-white rounded-2xl p-6 border border-gray-100">
                        <h3 className="text-lg font-bold text-gray-900 mb-6">ສະຖານະຫ້ອງພັກ</h3>
                        <div className="flex flex-col items-center">
                            <canvas ref={donutRef} className="mb-6" />

                            {/* Legend */}
                            <div className="grid grid-cols-2 gap-3 w-full">
                                <div className="flex items-center gap-2">
                                    <span className="w-3 h-3 rounded-full bg-emerald-500" />
                                    <span className="text-xs text-gray-600">ຫວ່າງ</span>
                                </div>
                                <div className="flex items-center gap-2">
                                    <span className="w-3 h-3 rounded-full bg-orange-500" />
                                    <span className="text-xs text-gray-600">ບໍ່ຫວ່າງ</span>
                                </div>
                                <div className="flex items-center gap-2">
                                    <span className="w-3 h-3 rounded-full bg-red-500" />
                                    <span className="text-xs text-gray-600">ສ້ອມແປງ</span>
                                </div>
                                <div className="flex items-center gap-2">
                                    <span className="w-3 h-3 rounded-full bg-violet-500" />
                                    <span className="text-xs text-gray-600">ຈອງແລ້ວ</span>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Bottom stats */}
                <div className="grid grid-cols-1 md:grid-cols-4 gap-5 animate-fade-in">
                    <div className="bg-gradient-to-br from-blue-500 to-blue-600 rounded-2xl p-5 text-white shadow-xl shadow-blue-500/20 card-hover">
                        <p className="text-sm text-blue-200">ການຈອງທັງໝົດ</p>
                        <p className="text-2xl font-bold mt-1">{stats?.totalBookings || 0}</p>
                    </div>
                    <div className="bg-gradient-to-br from-amber-500 to-orange-500 rounded-2xl p-5 text-white shadow-xl shadow-amber-500/20 card-hover">
                        <p className="text-sm text-amber-200">ລໍຖ້າດຳເນີນການ</p>
                        <p className="text-2xl font-bold mt-1">{stats?.pendingBookings || 0}</p>
                    </div>
                    <div className="bg-gradient-to-br from-emerald-500 to-green-600 rounded-2xl p-5 text-white shadow-xl shadow-emerald-500/20 card-hover">
                        <p className="text-sm text-emerald-200">ອະນຸມັດແລ້ວ</p>
                        <p className="text-2xl font-bold mt-1">{stats?.approvedBookings || 0}</p>
                    </div>
                    <div className="bg-gradient-to-br from-violet-600 to-purple-700 rounded-2xl p-5 text-white shadow-xl shadow-purple-500/20 card-hover">
                        <p className="text-sm text-purple-200">ລາຍຮັບທັງໝົດ</p>
                        <p className="text-2xl font-bold mt-1">฿{formatCurrency(stats?.totalRevenue || 0)}</p>
                    </div>
                </div>
            </div>
        </div>
    );
}
