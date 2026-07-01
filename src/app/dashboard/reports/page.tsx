"use client";

import React, { useEffect, useState } from "react";
import Header from "@/components/Header";
import type { ReportData } from "@/types";

export default function ReportsPage() {
    const [report, setReport] = useState<ReportData | null>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetch("/api/reports")
            .then((r) => r.json())
            .then((data) => {
                setReport(data);
                setLoading(false);
            })
            .catch(() => setLoading(false));
    }, []);

    const formatCurrency = (n: number) =>
        new Intl.NumberFormat("th-TH", {
            style: "currency",
            currency: "THB",
        }).format(n);

    if (loading) {
        return (
            <div className="flex items-center justify-center min-h-screen">
                <div className="w-8 h-8 border-4 border-blue-500 border-t-transparent rounded-full animate-spin" />
            </div>
        );
    }

    const maxMonthlyRevenue = Math.max(
        ...(report?.monthlyRevenue.map((r) => r.revenue) || [1])
    );
    const maxBookingsPerMonth = Math.max(
        ...(report?.bookingsPerMonth.map((b) => b.count) || [1])
    );

    const thaiMonths: Record<string, string> = {
        Jan: "ม.ค.", Feb: "ก.พ.", Mar: "มี.ค.", Apr: "เม.ย.",
        May: "พ.ค.", Jun: "มิ.ย.", Jul: "ก.ค.", Aug: "ส.ค.",
        Sep: "ก.ย.", Oct: "ต.ค.", Nov: "พ.ย.", Dec: "ธ.ค.",
    };

    return (
        <div>
            <Header title="รายงาน" subtitle="วิเคราะห์รายได้และสถิติการจอง" />

            <div className="px-8 pb-8 space-y-6 animate-fade-in">
                {/* Daily Revenue */}
                <div className="bg-white rounded-2xl p-6 border border-gray-100">
                    <h3 className="text-lg font-bold text-gray-900 mb-1">
                        รายได้รายวัน
                    </h3>
                    <p className="text-sm text-gray-500 mb-5">
                        รายละเอียดรายได้ของเดือนปัจจุบัน
                    </p>
                    {report?.dailyRevenue.length === 0 ? (
                        <p className="text-gray-400 text-sm py-8 text-center">
                            ยังไม่มีข้อมูลรายได้สำหรับเดือนนี้
                        </p>
                    ) : (
                        <div className="table-container">
                            <table>
                                <thead>
                                    <tr>
                                        <th>วันที่</th>
                                        <th>รายได้</th>
                                        <th>กราฟ</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {report?.dailyRevenue.map((item) => (
                                        <tr key={item.date}>
                                            <td className="font-medium">
                                                {new Date(item.date).toLocaleDateString("th-TH", {
                                                    weekday: "short",
                                                    month: "short",
                                                    day: "numeric",
                                                })}
                                            </td>
                                            <td className="font-semibold text-emerald-600">
                                                {formatCurrency(item.revenue)}
                                            </td>
                                            <td className="w-1/2">
                                                <div className="w-full bg-gray-100 rounded-full h-3">
                                                    <div
                                                        className="bg-gradient-to-r from-emerald-500 to-emerald-400 h-3 rounded-full transition-all duration-500"
                                                        style={{
                                                            width: `${(item.revenue /
                                                                    Math.max(
                                                                        ...(report?.dailyRevenue.map(
                                                                            (r) => r.revenue
                                                                        ) || [1])
                                                                    )) *
                                                                100
                                                                }%`,
                                                        }}
                                                    />
                                                </div>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    )}
                </div>

                {/* Monthly Revenue Chart */}
                <div className="bg-white rounded-2xl p-6 border border-gray-100">
                    <h3 className="text-lg font-bold text-gray-900 mb-1">
                        รายได้รายเดือน
                    </h3>
                    <p className="text-sm text-gray-500 mb-5">
                        แนวโน้มรายได้ตลอดทั้งปี
                    </p>
                    <div className="flex items-end gap-2 h-[200px] px-2">
                        {report?.monthlyRevenue.map((item) => (
                            <div
                                key={item.month}
                                className="flex-1 flex flex-col items-center gap-1"
                            >
                                <span className="text-[10px] font-semibold text-gray-700">
                                    {item.revenue > 0 ? formatCurrency(item.revenue) : ""}
                                </span>
                                <div
                                    className={`w-full rounded-t-lg transition-all duration-700 ${item.revenue > 0
                                            ? "bg-gradient-to-t from-blue-600 to-blue-400"
                                            : "bg-gray-100"
                                        }`}
                                    style={{
                                        height: `${maxMonthlyRevenue > 0
                                                ? Math.max((item.revenue / maxMonthlyRevenue) * 160, item.revenue > 0 ? 20 : 4)
                                                : 4
                                            }px`,
                                    }}
                                />
                                <span className="text-[10px] font-medium text-gray-500">
                                    {thaiMonths[item.month] || item.month}
                                </span>
                            </div>
                        ))}
                    </div>
                </div>

                {/* Bookings Per Month */}
                <div className="bg-white rounded-2xl p-6 border border-gray-100">
                    <h3 className="text-lg font-bold text-gray-900 mb-1">
                        จำนวนการจองรายเดือน
                    </h3>
                    <p className="text-sm text-gray-500 mb-5">
                        ปริมาณการจองในแต่ละเดือน
                    </p>
                    <div className="flex items-end gap-2 h-[200px] px-2">
                        {report?.bookingsPerMonth.map((item) => (
                            <div
                                key={item.month}
                                className="flex-1 flex flex-col items-center gap-1"
                            >
                                <span className="text-[10px] font-bold text-gray-700">
                                    {item.count > 0 ? item.count : ""}
                                </span>
                                <div
                                    className={`w-full rounded-t-lg transition-all duration-700 ${item.count > 0
                                            ? "bg-gradient-to-t from-violet-600 to-violet-400"
                                            : "bg-gray-100"
                                        }`}
                                    style={{
                                        height: `${maxBookingsPerMonth > 0
                                                ? Math.max(
                                                    (item.count / maxBookingsPerMonth) * 160,
                                                    item.count > 0 ? 20 : 4
                                                )
                                                : 4
                                            }px`,
                                    }}
                                />
                                <span className="text-[10px] font-medium text-gray-500">
                                    {thaiMonths[item.month] || item.month}
                                </span>
                            </div>
                        ))}
                    </div>
                </div>
            </div>
        </div>
    );
}
