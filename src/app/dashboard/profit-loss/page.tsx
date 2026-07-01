"use client";

import React, { useEffect, useState } from "react";
import Header from "@/components/Header";

interface ReportData {
    dailyRevenue: { date: string; revenue: number }[];
    monthlyRevenue: { month: string; revenue: number }[];
    bookingsPerMonth: { month: string; count: number }[];
}

interface Expense {
    id: string;
    title: string;
    category: string;
    amount: number;
    date: string;
}

export default function ProfitLossPage() {
    const [report, setReport] = useState<ReportData | null>(null);
    const [expenses, setExpenses] = useState<Expense[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        Promise.all([
            fetch("/api/reports").then(r => r.json()),
            fetch("/api/expenses").then(r => r.json()),
        ])
            .then(([reportData, expenseData]) => {
                setReport(reportData);
                setExpenses(expenseData);
                setLoading(false);
            })
            .catch(() => setLoading(false));
    }, []);

    const formatCurrency = (n: number) =>
        new Intl.NumberFormat("th-TH", { style: "currency", currency: "THB" }).format(n);

    if (loading) {
        return (
            <div className="flex items-center justify-center min-h-screen">
                <div className="w-8 h-8 border-4 border-blue-500 border-t-transparent rounded-full animate-spin" />
            </div>
        );
    }

    const totalRevenue = report?.monthlyRevenue.reduce((s, r) => s + r.revenue, 0) || 0;
    const totalExpense = expenses.reduce((s, e) => s + e.amount, 0);
    const profit = totalRevenue - totalExpense;
    const profitPercent = totalRevenue > 0 ? ((profit / totalRevenue) * 100).toFixed(1) : "0";

    const thaiMonths: Record<string, string> = {
        Jan: "ມ.ກ.", Feb: "ກ.ພ.", Mar: "ມີ.ນ.", Apr: "ເມ.ສ.",
        May: "ພ.ພ.", Jun: "ມິ.ຖ.", Jul: "ກ.ລ.", Aug: "ສ.ຫ.",
        Sep: "ກ.ຍ.", Oct: "ຕ.ລ.", Nov: "ພ.ຈ.", Dec: "ທ.ວ.",
    };

    // Group expenses by category
    const expenseByCategory = expenses.reduce((acc, e) => {
        acc[e.category] = (acc[e.category] || 0) + e.amount;
        return acc;
    }, {} as Record<string, number>);

    const sortedCategories = Object.entries(expenseByCategory).sort((a, b) => b[1] - a[1]);
    const maxCategoryAmount = sortedCategories.length > 0 ? sortedCategories[0][1] : 1;

    return (
        <div>
            <Header title="ລາຍງານກຳໄລ/ຂາດທຶນ" subtitle="ວິເຄາະຜົນປະກອບການໂຮງແຮມ" />

            <div className="px-8 pb-8 space-y-6 animate-fade-in">
                {/* Summary Cards */}
                <div className="grid grid-cols-1 md:grid-cols-4 gap-5">
                    <div className="bg-gradient-to-br from-emerald-500 to-green-600 rounded-2xl p-6 text-white shadow-xl shadow-emerald-500/20 card-hover">
                        <p className="text-sm text-emerald-200">ລາຍຮັບລວມ</p>
                        <p className="text-2xl font-bold mt-1">{formatCurrency(totalRevenue)}</p>
                    </div>
                    <div className="bg-gradient-to-br from-red-500 to-rose-600 rounded-2xl p-6 text-white shadow-xl shadow-red-500/20 card-hover">
                        <p className="text-sm text-red-200">ຄ່າໃຊ້ຈ່າຍລວມ</p>
                        <p className="text-2xl font-bold mt-1">{formatCurrency(totalExpense)}</p>
                    </div>
                    <div className={`bg-gradient-to-br ${profit >= 0 ? "from-blue-500 to-blue-600 shadow-blue-500/20" : "from-orange-500 to-orange-600 shadow-orange-500/20"} rounded-2xl p-6 text-white shadow-xl card-hover`}>
                        <p className="text-sm text-blue-200">{profit >= 0 ? "ກຳໄລສຸດທິ" : "ຂາດທຶນສຸດທິ"}</p>
                        <p className="text-2xl font-bold mt-1">{formatCurrency(Math.abs(profit))}</p>
                    </div>
                    <div className="bg-white rounded-2xl p-6 border border-gray-100 card-hover">
                        <p className="text-sm text-gray-500">ອັດຕາກຳໄລ</p>
                        <p className={`text-2xl font-bold mt-1 ${profit >= 0 ? "text-emerald-600" : "text-red-600"}`}>
                            {profit >= 0 ? "+" : "-"}{profitPercent}%
                        </p>
                    </div>
                </div>

                {/* Revenue vs Expense Chart */}
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                    {/* Monthly Revenue */}
                    <div className="bg-white rounded-2xl p-6 border border-gray-100">
                        <h3 className="text-lg font-bold text-gray-900 mb-1">ລາຍຮັບລາຍເດືອນ</h3>
                        <p className="text-sm text-gray-500 mb-5">ແນວໂນ້ມລາຍຮັບຕະຫຼອດປີ</p>
                        <div className="flex items-end gap-2 h-[180px] px-2">
                            {report?.monthlyRevenue.map(item => {
                                const maxR = Math.max(...(report?.monthlyRevenue.map(r => r.revenue) || [1]));
                                return (
                                    <div key={item.month} className="flex-1 flex flex-col items-center gap-1">
                                        <span className="text-[9px] font-semibold text-gray-600">
                                            {item.revenue > 0 ? `${(item.revenue / 1000).toFixed(0)}k` : ""}
                                        </span>
                                        <div
                                            className={`w-full rounded-t-lg transition-all duration-700 ${item.revenue > 0 ? "bg-gradient-to-t from-emerald-600 to-emerald-400" : "bg-gray-100"
                                                }`}
                                            style={{ height: `${maxR > 0 ? Math.max((item.revenue / maxR) * 140, item.revenue > 0 ? 16 : 4) : 4}px` }}
                                        />
                                        <span className="text-[9px] font-medium text-gray-500">{thaiMonths[item.month] || item.month}</span>
                                    </div>
                                );
                            })}
                        </div>
                    </div>

                    {/* Expense by Category */}
                    <div className="bg-white rounded-2xl p-6 border border-gray-100">
                        <h3 className="text-lg font-bold text-gray-900 mb-1">ຄ່າໃຊ້ຈ່າຍຕາມໝວດໝູ່</h3>
                        <p className="text-sm text-gray-500 mb-5">ການກະຈາຍຄ່າໃຊ້ຈ່າຍ</p>
                        {sortedCategories.length === 0 ? (
                            <p className="text-gray-400 text-sm py-8 text-center">ຍັງບໍ່ມີຂໍ້ມູນຄ່າໃຊ້ຈ່າຍ</p>
                        ) : (
                            <div className="space-y-3">
                                {sortedCategories.map(([cat, amount]) => (
                                    <div key={cat}>
                                        <div className="flex items-center justify-between mb-1">
                                            <span className="text-sm font-medium text-gray-700">{cat}</span>
                                            <span className="text-sm font-semibold text-red-600">{formatCurrency(amount)}</span>
                                        </div>
                                        <div className="w-full bg-gray-100 rounded-full h-2.5">
                                            <div
                                                className="bg-gradient-to-r from-red-500 to-rose-400 h-2.5 rounded-full transition-all duration-500"
                                                style={{ width: `${(amount / maxCategoryAmount) * 100}%` }}
                                            />
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                </div>

                {/* Profit/Loss Summary Table */}
                <div className="bg-white rounded-2xl p-6 border border-gray-100">
                    <h3 className="text-lg font-bold text-gray-900 mb-4">ສະຫຼຸບຜົນປະກອບການ</h3>
                    <div className="table-container">
                        <table>
                            <thead>
                                <tr>
                                    <th>ລາຍການ</th>
                                    <th className="text-right">ຈຳນວນເງິນ</th>
                                </tr>
                            </thead>
                            <tbody>
                                <tr>
                                    <td className="font-semibold text-gray-900">📈 ລາຍຮັບຈາກການຈອງຫ້ອງພັກ</td>
                                    <td className="text-right font-semibold text-emerald-600">{formatCurrency(totalRevenue)}</td>
                                </tr>
                                {sortedCategories.map(([cat, amount]) => (
                                    <tr key={cat}>
                                        <td className="text-gray-600 pl-6">📉 {cat}</td>
                                        <td className="text-right font-semibold text-red-600">-{formatCurrency(amount)}</td>
                                    </tr>
                                ))}
                                <tr className="border-t-2 border-gray-300">
                                    <td className="font-bold text-gray-900 text-lg">{profit >= 0 ? "✅ ກຳໄລສຸດທິ" : "❌ ขาดทุนสุทธิ"}</td>
                                    <td className={`text-right font-bold text-lg ${profit >= 0 ? "text-emerald-600" : "text-red-600"}`}>
                                        {profit >= 0 ? "+" : ""}{formatCurrency(profit)}
                                    </td>
                                </tr>
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>
        </div>
    );
}
